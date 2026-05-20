import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// ── M-Pesa STK Push ────────────────────────────────────────────────────
async function getMpesaToken(): Promise<string> {
  const key = process.env.MPESA_CONSUMER_KEY!;
  const secret = process.env.MPESA_CONSUMER_SECRET!;
  const credentials = Buffer.from(`${key}:${secret}`).toString("base64");

  const res = await fetch(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    { headers: { Authorization: `Basic ${credentials}` } }
  );
  const data = await res.json();
  return data.access_token;
}

async function initiateMpesaSTK(phone: string, amount: number, orderId: string) {
  const token = await getMpesaToken();
  const shortCode = process.env.MPESA_BUSINESS_SHORT_CODE!;
  const passkey = process.env.MPESA_PASSKEY!;
  const timestamp = new Date()
    .toISOString()
    .replace(/[-T:.Z]/g, "")
    .slice(0, 14);
  const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64");

  // Normalize phone: ensure format 254XXXXXXXXX
  const normalizedPhone = phone.replace(/^\+/, "").replace(/^0/, "254");

  const body = {
    BusinessShortCode: shortCode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: Math.ceil(amount),
    PartyA: normalizedPhone,
    PartyB: shortCode,
    PhoneNumber: normalizedPhone,
    CallBackURL: process.env.MPESA_CALLBACK_URL!,
    AccountReference: `LUMAT-${orderId.slice(0, 8).toUpperCase()}`,
    TransactionDesc: `Lumat Furniture Order ${orderId.slice(0, 8)}`,
  };

  const res = await fetch(
    "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  return res.json();
}

// ── WhatsApp notification to shop owner ───────────────────────────────
async function sendWhatsAppNotification(order: {
  id: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  shipping_address: { full_name: string; phone: string; county: string; town: string };
  assembly: boolean;
  total: number;
}) {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const ownerNumber = process.env.OWNER_WHATSAPP_NUMBER;

  if (!token || !phoneNumberId || !ownerNumber) return;

  const itemsList = order.items
    .map((i) => `• ${i.name} ×${i.quantity} — KSh ${i.price.toLocaleString()}`)
    .join("\n");

  const message = [
    `🛒 *New Order Received!*`,
    ``,
    `*Order ID:* ${order.id.slice(0, 8).toUpperCase()}`,
    ``,
    `*Customer:* ${order.shipping_address.full_name}`,
    `*Phone:* ${order.shipping_address.phone}`,
    `*Delivery:* ${order.shipping_address.town}, ${order.shipping_address.county}`,
    ``,
    `*Items:*`,
    itemsList,
    ``,
    `*Assembly:* ${order.assembly ? "Yes (+KSh 500)" : "No"}`,
    `*Total:* KSh ${order.total.toLocaleString()}`,
    ``,
    `Check admin dashboard for full details.`,
  ].join("\n");

  await fetch(
    `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: ownerNumber,
        type: "text",
        text: { body: message },
      }),
    }
  );
}

// ── POST /api/orders ───────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, shipping_address, assembly, subtotal, shipping_fee, assembly_fee, total, mpesa_phone, user_id } = body;

    // 1. Validate required fields
    if (!items?.length || !shipping_address || !total) {
      return NextResponse.json({ error: "Missing required order fields" }, { status: 400 });
    }

    // 2. Save order to Supabase
    const db = supabaseAdmin();
    const { data: order, error } = await db
      .from("orders")
      .insert({
        user_id: user_id ?? null,
        items,
        shipping_address,
        assembly: assembly ?? false,
        subtotal,
        shipping_fee: shipping_fee ?? 0,
        assembly_fee: assembly_fee ?? 0,
        total,
        status: "pending",
        payment_method: "mpesa",
        payment_status: "pending",
      })
      .select()
      .single();

    if (error || !order) {
      return NextResponse.json({ error: error?.message ?? "Failed to create order" }, { status: 500 });
    }

    // 3. Initiate M-Pesa STK push (non-blocking — don't fail order if this fails)
    try {
      if (mpesa_phone) {
        await initiateMpesaSTK(mpesa_phone, total, order.id);
      }
    } catch (mpesaErr) {
      console.error("M-Pesa STK push failed:", mpesaErr);
      // Order is already saved — don't return an error to the client
    }

    // 4. Send WhatsApp notification to owner (non-blocking)
    try {
      await sendWhatsAppNotification({
        id: order.id,
        items,
        shipping_address,
        assembly: assembly ?? false,
        total,
      });
    } catch (waErr) {
      console.error("WhatsApp notification failed:", waErr);
    }

    return NextResponse.json({ order_id: order.id }, { status: 201 });
  } catch (err) {
    console.error("/api/orders error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
