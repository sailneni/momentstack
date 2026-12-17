import { NextRequest, NextResponse } from "next/server";
import { getOrderById, updateOrder } from "@/lib/db";
import crypto from "crypto";

function isAdmin(req: NextRequest): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  const sessionToken = req.cookies.get("lk_admin_session")?.value;
  if (!sessionToken) return false;
  const expected = crypto
    .createHash("sha256")
    .update(adminPassword + (process.env.ADMIN_SECRET ?? "lk-dev-secret"))
    .digest("hex");
  return sessionToken === expected;
}

type Params = Promise<{ id: string }>;

const VALID_STATUSES = [
  "pending_payment",
  "payment_confirmed",
  "processing",
  "printing",
  "shipped",
  "delivered",
  "cancelled",
];

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  let body: { status?: string; trackingNumber?: string; notes?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status value." }, { status: 422 });
  }

  try {
    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    await updateOrder(id, {
      status: body.status,
      tracking_number: body.trackingNumber,
      notes: body.notes,
    });
    const updated = await getOrderById(id);
    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("Failed to update order:", err);
    return NextResponse.json({ error: "Could not update order." }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Params }) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    const order = await getOrderById(id);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json({ order });
  } catch (err) {
    console.error("Failed to fetch order:", err);
    return NextResponse.json({ error: "Could not fetch order." }, { status: 500 });
  }
}
