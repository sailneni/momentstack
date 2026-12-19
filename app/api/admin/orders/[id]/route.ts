import { NextRequest, NextResponse } from "next/server";
import { getOrderById, updateOrder } from "@/lib/db";
import { deleteOrderFiles } from "@/lib/r2";
import { sendPaymentConfirmed, sendPaymentRejected } from "@/lib/email";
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
  "awaiting_payment",
  "pending_payment",
  "payment_verification_pending",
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
  let body: {
    status?: string;
    trackingNumber?: string;
    notes?: string;
    action?: "confirm_payment" | "reject_payment" | "delete_r2_files";
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const order = await getOrderById(id).catch(() => null);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Handle special actions
  if (body.action === "confirm_payment") {
    // Prevent re-confirming an already-confirmed payment
    if (order.status === "payment_confirmed") {
      return NextResponse.json({ error: "Payment already confirmed." }, { status: 409 });
    }
    const now = new Date().toISOString();
    await updateOrder(id, {
      status: "payment_confirmed",
      payment_verified_at: now,
      payment_verified_by: "admin",
    });
    // Send confirmation email (non-blocking)
    sendPaymentConfirmed({
      orderId:       id,
      customerEmail: order.customer.email,
      customerName:  `${order.customer.firstName} ${order.customer.lastName}`.trim(),
    }).catch((e) => console.error("Confirm email error:", e));
    const updated = await getOrderById(id);
    return NextResponse.json({ order: updated });
  }

  if (body.action === "reject_payment") {
    await updateOrder(id, { status: "payment_rejected" });
    sendPaymentRejected({
      orderId:       id,
      customerEmail: order.customer.email,
      customerName:  `${order.customer.firstName} ${order.customer.lastName}`.trim(),
    }).catch((e) => console.error("Reject email error:", e));
    const updated = await getOrderById(id);
    return NextResponse.json({ order: updated });
  }

  if (body.action === "delete_r2_files") {
    try {
      const count = await deleteOrderFiles(id);
      return NextResponse.json({ deleted: count });
    } catch (err) {
      console.error("R2 delete error:", err);
      return NextResponse.json({ error: "Could not delete files." }, { status: 500 });
    }
  }

  // Standard status/tracking/notes update
  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status value." }, { status: 422 });
  }

  await updateOrder(id, {
    status:          body.status,
    tracking_number: body.trackingNumber,
    notes:           body.notes,
  });

  // Auto-delete R2 files when marked shipped
  if (body.status === "shipped") {
    deleteOrderFiles(id).catch((e) => console.error("R2 auto-delete on ship error:", e));
  }

  const updated = await getOrderById(id);
  return NextResponse.json({ order: updated });
}

export async function GET(req: NextRequest, { params }: { params: Params }) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const order = await getOrderById(id).catch(() => null);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order });
}
