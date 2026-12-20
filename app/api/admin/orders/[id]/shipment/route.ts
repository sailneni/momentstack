import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getOrderById, updateOrder, sql } from "@/lib/db";
import { createShipmentForPurchase, getRates, deleteShipment } from "@/lib/chitchats";
import { combinePackages } from "@/lib/packageProfiles";

type Params = Promise<{ id: string }>;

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

/**
 * POST /api/admin/orders/[id]/shipment
 * Purchases a shipping label from Chit Chats for this order.
 * Uses the postage_type stored at checkout, or re-fetches rates if missing.
 */
export async function POST(req: NextRequest, { params }: { params: Params }) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const order = await getOrderById(id).catch(() => null);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.shipping_provider_ref) {
    return NextResponse.json(
      { error: "A shipment has already been created for this order." },
      { status: 409 }
    );
  }

  const shippingData = order.shipping;
  if (!shippingData?.city || !shippingData?.province) {
    return NextResponse.json({ error: "Order has no shipping address." }, { status: 422 });
  }

  // Determine postage_type to use
  let postageType = shippingData.postage_type ?? null;

  // If not stored, re-fetch rates and pick cheapest
  if (!postageType) {
    if (!order.items?.length) {
      return NextResponse.json({ error: "Cannot determine package — no items on order." }, { status: 422 });
    }
    const pkg = combinePackages(
      order.items.map((item) => ({
        productSlug: item.productSlug,
        formatId: (item as { formatId?: string }).formatId ?? "",
        sizeId:   (item as { sizeId?: string }).sizeId   ?? "",
        quantity:  item.quantity,
      }))
    );
    const { rates, shipmentId } = await getRates({
      toName:        `${order.customer.firstName} ${order.customer.lastName}`.trim() || "Customer",
      toAddress1:    shippingData.address || "1 Main St",
      toCity:        shippingData.city,
      toProvinceCode: shippingData.province,
      toPostalCode:  shippingData.postalCode,
      description:   "Photo prints and calendars",
      orderValueCad: order.pricing?.subtotal ?? 0,
      weightG:       pkg.weight_g,
      lengthCm:      pkg.length_cm,
      widthCm:       pkg.width_cm,
      heightCm:      pkg.height_cm,
      packageType:   pkg.package_type,
    });
    if (shipmentId) deleteShipment(shipmentId).catch(() => {});
    if (!rates.length) {
      return NextResponse.json({ error: "No shipping rates available." }, { status: 422 });
    }
    const sorted = rates
      .filter((r) => parseFloat(r.payment_amount) > 0)
      .sort((a, b) => parseFloat(a.payment_amount) - parseFloat(b.payment_amount));
    postageType = sorted[0].postage_type;
  }

  // Build package dims (from stored JSONB or recalculate)
  const pkgStored = shippingData.package;
  let dims = pkgStored
    ? { weightG: pkgStored.weight_g, lengthCm: pkgStored.length_cm, widthCm: pkgStored.width_cm, heightCm: pkgStored.height_cm }
    : null;

  if (!dims && order.items?.length) {
    const pkg = combinePackages(
      order.items.map((item) => ({
        productSlug: item.productSlug,
        formatId: (item as { formatId?: string }).formatId ?? "",
        sizeId:   (item as { sizeId?: string }).sizeId   ?? "",
        quantity:  item.quantity,
      }))
    );
    dims = { weightG: pkg.weight_g, lengthCm: pkg.length_cm, widthCm: pkg.width_cm, heightCm: pkg.height_cm };
  }

  if (!dims) {
    return NextResponse.json({ error: "Cannot determine package dimensions." }, { status: 422 });
  }

  let shipment;
  try {
    shipment = await createShipmentForPurchase({
      toName:        `${order.customer.firstName} ${order.customer.lastName}`.trim() || "Customer",
      toAddress1:    shippingData.address || "1 Main St",
      toCity:        shippingData.city,
      toProvinceCode: shippingData.province,
      toPostalCode:  shippingData.postalCode,
      description:   "Photo prints and calendars",
      orderValueCad: order.pricing?.subtotal ?? 0,
      weightG:       dims.weightG,
      lengthCm:      dims.lengthCm,
      widthCm:       dims.widthCm,
      heightCm:      dims.heightCm,
      packageType:   "parcel",
      postageType,
    });
  } catch (err) {
    console.error("Chit Chats shipment creation failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create shipment." },
      { status: 502 }
    );
  }

  // Persist shipment details
  await updateOrder(id, {
    status:                "shipped",
    tracking_number:       shipment.tracking_number ?? undefined,
    shipping_provider_ref: shipment.id,
    shipping_label_url:    shipment.label_pdf_url ?? shipment.label_png_url ?? undefined,
    shipping_actual_cost:  shipment.payment_amount ? parseFloat(shipment.payment_amount) : undefined,
  });

  return NextResponse.json({
    shipment_id:    shipment.id,
    tracking_number: shipment.tracking_number ?? null,
    label_pdf_url:  shipment.label_pdf_url ?? null,
    label_png_url:  shipment.label_png_url ?? null,
    actual_cost:    shipment.payment_amount ?? null,
  });
}
