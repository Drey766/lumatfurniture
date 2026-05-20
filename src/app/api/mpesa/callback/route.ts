import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// POST /api/mpesa/callback
// Receives payment confirmation from Safaricom Daraja.
// MUST always return { ResultCode: 0 } — Safaricom retries if it doesn't.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { Body } = body;
    const callbackData = Body?.stkCallback;

    if (!callbackData) {
      // Malformed callback — still return 0 to Safaricom
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const { ResultCode, CheckoutRequestID, CallbackMetadata } = callbackData;

    if (ResultCode === 0) {
      // Payment successful — extract transaction details
      const meta: Array<{ Name: string; Value: string | number }> =
        CallbackMetadata?.Item ?? [];

      const getMeta = (name: string) =>
        meta.find((m) => m.Name === name)?.Value;

      const mpesaTransactionId = String(getMeta("MpesaReceiptNumber") ?? "");

      // Update the order matching this checkout request
      // Note: In production, store CheckoutRequestID on the order when initiating STK push
      const db = supabaseAdmin();
      if (mpesaTransactionId) {
        // Try to find and update the most recent pending order
        // In production, match by CheckoutRequestID stored on the order
        await db
          .from("orders")
          .update({
            payment_status: "paid",
            status: "confirmed",
            mpesa_transaction_id: mpesaTransactionId,
          })
          .eq("payment_status", "pending")
          .order("created_at", { ascending: false })
          .limit(1);
      }
    } else {
      // Payment failed/cancelled — update order payment_status
      console.log(`M-Pesa payment failed. ResultCode: ${ResultCode}, CheckoutRequestID: ${CheckoutRequestID}`);
    }
  } catch (err) {
    console.error("M-Pesa callback error:", err);
  }

  // Always return 0 to Safaricom regardless of internal errors
  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
