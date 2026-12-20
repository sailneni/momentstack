import { NextRequest, NextResponse } from "next/server";
import { insertOrder, getAllOrders, getSetting } from "@/lib/db";
import { sendOrderConfirmation, sendAdminOrderNotification } from "@/lib/email";
import crypto from "crypto";

function generateOrderId(): string {
  const now  = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `LK-${date}-${rand}`;
}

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

export async function POST(req: NextRequest) {
  let body: {
    customer: { name: string; email: string; phone?: string };
    shipping: {
      address: { line1?: string; line2?: string; city?: string; province?: string; postalCode?: string } | string;
      city?: string;
      province?: string;
      postalCode?: string;
      method: string;
      cost: number;
      estimated_delivery?: string;
      postage_type?: string;
      package?: {
        weight_g: number;
        length_cm: number;
        width_cm: number;
        height_cm: number;
        type: string;
      };
    };
    items: Array<{
      productSlug: string;
      productName: string;
      templateName?: string;
      quantity: number;
      pricePerUnit: number;
      total: number;
    }>;
    subtotal: number;
    shippingCost: number;
    tax: number;
    taxRate?: number;
    total: number;
    currency?: string;
    /** Pre-uploaded R2 file keys from the cart items (uploaded at "Add to Cart" time). */
    r2Files?: Array<{ key: string; filename: string; url: string; size?: number; lastModified?: string }>;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body.customer?.email || !body.customer?.name) {
    return NextResponse.json({ error: "Customer name and email are required." }, { status: 422 });
  }
  const addrObj = typeof body.shipping?.address === "object" && body.shipping.address !== null
    ? body.shipping.address
    : {} as Record<string, string>;
  const city        = addrObj.city       ?? body.shipping?.city       ?? "";
  const province    = addrObj.province   ?? body.shipping?.province   ?? "";
  const postalCode  = addrObj.postalCode ?? body.shipping?.postalCode ?? "";
  const addressLine = addrObj.line1
    ? [addrObj.line1, addrObj.line2].filter(Boolean).join(", ")
    : (typeof body.shipping?.address === "string" ? body.shipping.address : "");

  if (!city || !province) {
    return NextResponse.json({ error: "Shipping address is incomplete." }, { status: 422 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "No items in order." }, { status: 422 });
  }
  if (typeof body.total !== "number" || body.total <= 0) {
    return NextResponse.json({ error: "Invalid order total." }, { status: 422 });
  }

  const orderId   = generateOrderId();
  const nameParts = body.customer.name.trim().split(" ");
  const firstName = nameParts[0] ?? "";
  const lastName  = nameParts.slice(1).join(" ") || "";

  // Load business origin from DB (editable in admin), fallback to env vars
  const [originAddress, originCity, originProvince, originPostal, originCountry] =
    await Promise.all([
      getSetting("business_address").catch(() => null),
      getSetting("business_city").catch(() => null),
      getSetting("business_province").catch(() => null),
      getSetting("business_postal_code").catch(() => null),
      getSetting("business_country").catch(() => null),
    ]);

  const shippingOrigin = {
    address:    originAddress    ?? process.env.BUSINESS_ADDRESS_LINE1 ?? "",
    city:       originCity       ?? process.env.BUSINESS_CITY          ?? "",
    province:   originProvince   ?? process.env.BUSINESS_PROVINCE      ?? "",
    postalCode: originPostal     ?? process.env.BUSINESS_POSTAL_CODE   ?? "",
    country:    originCountry    ?? process.env.BUSINESS_COUNTRY       ?? "CA",
  };

  try {
    await insertOrder({
      id:         orderId,
      created_at: new Date().toISOString(),
      status:     "awaiting_payment",
      customer:   { firstName, lastName, email: body.customer.email, phone: body.customer.phone },
      shipping: {
        address:            addressLine,
        city,
        province,
        postalCode,
        estimated_delivery: body.shipping.estimated_delivery,
        postage_type:       body.shipping.postage_type,
        origin:             shippingOrigin,
        package:            body.shipping.package,
      },
      items:      body.items,
      pricing: {
        subtotal:  body.subtotal,
        tax:       body.tax,
        taxRate:   body.taxRate ?? 0,
        shipping:  body.shippingCost,
        total:     body.total,
      },
      shipping_method: body.shipping.method,
      payment_method:  "interac",
      currency:        body.currency ?? "CAD",
      r2_files:        body.r2Files ?? [],
    });
  } catch (err) {
    console.error("Failed to save order to Neon:", err);
    return NextResponse.json({ error: "Could not save order. Please try again." }, { status: 500 });
  }

  // Send emails (non-blocking — don't fail the order if email fails)
  const emailData = {
    orderId,
    customerName:  `${firstName} ${lastName}`.trim(),
    customerEmail: body.customer.email,
    total:         body.total,
    items:         body.items,
  };
  Promise.all([
    sendOrderConfirmation(emailData).catch((e) => console.error("Confirm email failed:", e)),
    sendAdminOrderNotification(emailData).catch((e) => console.error("Admin email failed:", e)),
  ]);

  return NextResponse.json({ orderId }, { status: 201 });
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const orders = await getAllOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("Failed to fetch orders:", err);
    return NextResponse.json({ error: "Could not fetch orders." }, { status: 500 });
  }
}
