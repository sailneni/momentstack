import { NextRequest, NextResponse } from "next/server";
import { getRates, deleteShipment } from "@/lib/chitchats";
import { combinePackages } from "@/lib/packageProfiles";
import { getSetting } from "@/lib/db";

type ItemForShipping = {
  productSlug: string;
  formatId: string;
  sizeId: string;
  quantity: number;
};

export async function POST(req: NextRequest) {
  let body: {
    destination: {
      address?: string;
      city: string;
      province: string;
      postalCode: string;
    };
    items: ItemForShipping[];
    subtotal: number;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { destination, items, subtotal } = body;

  if (!destination?.city || !destination?.province || !destination?.postalCode) {
    return NextResponse.json({ error: "Incomplete destination address." }, { status: 422 });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "No items provided." }, { status: 422 });
  }

  const pkg = combinePackages(items);

  // Load business origin from DB (editable in admin), fallback to env vars
  const [originCity, originProvince] = await Promise.all([
    getSetting("business_city").catch(() => null),
    getSetting("business_province").catch(() => null),
  ]);

  const shippingOrigin = {
    address: (await getSetting("business_address").catch(() => null))
      ?? process.env.BUSINESS_ADDRESS_LINE1
      ?? "",
    city: originCity ?? process.env.BUSINESS_CITY ?? "",
    province: originProvince ?? process.env.BUSINESS_PROVINCE ?? "ON",
    postalCode: (await getSetting("business_postal_code").catch(() => null))
      ?? process.env.BUSINESS_POSTAL_CODE
      ?? "",
    country: "CA",
  };

  try {
    const { rates, shipmentId } = await getRates({
      toName: "Customer",
      toAddress1: destination.address || "1 Main St",
      toCity: destination.city,
      toProvinceCode: destination.province,
      toPostalCode: destination.postalCode,
      description: "Photo prints and calendars",
      orderValueCad: subtotal,
      weightG: pkg.weight_g,
      lengthCm: pkg.length_cm,
      widthCm: pkg.width_cm,
      heightCm: pkg.height_cm,
      packageType: pkg.package_type,
    });

    // Delete the temp shipment (non-blocking)
    if (shipmentId) {
      deleteShipment(shipmentId).catch(() => {});
    }

    if (rates.length === 0) {
      return NextResponse.json(
        { error: "No shipping rates available for this destination." },
        { status: 422 }
      );
    }

    // Pick the cheapest valid rate by total payment amount (includes all fees + taxes)
    const sorted = rates
      .filter((r) => parseFloat(r.payment_amount) > 0)
      .sort((a, b) => parseFloat(a.payment_amount) - parseFloat(b.payment_amount));

    if (sorted.length === 0) {
      return NextResponse.json({ error: "No valid shipping rates found." }, { status: 422 });
    }

    const cheapest = sorted[0];

    return NextResponse.json({
      cost: parseFloat(cheapest.payment_amount),
      estimated_delivery: cheapest.delivery_time_description ?? null,
      postage_type: cheapest.postage_type,
      origin: shippingOrigin,
      package: {
        weight_g: pkg.weight_g,
        length_cm: pkg.length_cm,
        width_cm: pkg.width_cm,
        height_cm: pkg.height_cm,
        type: pkg.package_type,
      },
    });
  } catch (err) {
    console.error("Shipping rate error:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("not configured")) {
      return NextResponse.json(
        { error: "Shipping is temporarily unavailable. Please contact us to complete your order." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Could not retrieve shipping costs. Please try again." },
      { status: 503 }
    );
  }
}
