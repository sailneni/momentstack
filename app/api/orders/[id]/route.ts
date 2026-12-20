import { NextRequest, NextResponse } from "next/server";
import { getOrderById, updateOrder } from "@/lib/db";

type Params = Promise<{ id: string }>;

/**
 * PATCH /api/orders/[id]
 * Customer-facing: mark payment as sent.
 * Only transitions awaiting_payment → payment_verification_pending.
 * Never marks order as paid — that is admin-only.
 */
export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  let body: { action: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (body.action !== "payment_sent") {
    return NextResponse.json({ error: "Unknown action." }, { status: 422 });
  }

  const order = await getOrderById(id).catch(() => null);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Only allow this transition; prevent duplicate submissions
  if (!["awaiting_payment", "pending_payment"].includes(order.status)) {
    return NextResponse.json(
      { error: "Payment already submitted or order is not awaiting payment." },
      { status: 409 }
    );
  }

  await updateOrder(id, { status: "payment_verification_pending" });
  return NextResponse.json({ status: "payment_verification_pending" });
}

/** GET /api/orders/[id] — customer order status lookup. */
export async function GET(_req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const order = await getOrderById(id).catch(() => null);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  // Return only safe fields (no internal shipping provider details)
  return NextResponse.json({
    id:                 order.id,
    status:             order.status,
    created_at:         order.created_at,
    total:              order.pricing?.total,
    currency:           order.currency,
    payment_method:     order.payment_method,
    estimated_delivery: order.shipping?.estimated_delivery ?? null,
    tracking_number:    order.tracking_number ?? null,
  });
}
