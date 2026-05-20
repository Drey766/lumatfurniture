import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// GET /api/products — fetch products with optional filters
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const limit = parseInt(searchParams.get("limit") ?? "48");

    const db = supabaseAdmin();
    let query = db.from("products").select("*");

    if (category) query = query.eq("category", category);
    if (featured === "true") query = query.eq("is_featured", true);

    query = query.order("created_at", { ascending: false }).limit(limit);

    const { data, error } = await query;

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/products — create a new product (admin only in production)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = supabaseAdmin();
    const { data, error } = await db
      .from("products")
      .insert(body)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
