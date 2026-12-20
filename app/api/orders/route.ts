import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken, USER_COOKIE } from "@/lib/userAuth";
import { sql, initSchema } from "@/lib/db";

/** GET /api/orders — returns orders for the currently logged-in user (by email). */
export async function GET(req: NextRequest) {
  const token = req.cookies.get(USER_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = await verifyUserToken(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await initSchema();
  const userRows = await sql`SELECT email FROM users WHERE id = ${payload.userId}::uuid`;
  const email = (userRows[0] as { email: string } | undefined)?.email;
  if (!email) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const rows = await sql`
    SELECT id, created_at, status, pricing, currency, shipping, tracking_number
    FROM orders
    WHERE customer->>'email' = ${email}
    ORDER BY created_at DESC
    LIMIT 20
  `;

  const orders = (rows as Array<{
    id: string;
    created_at: string;
    status: string;
    pricing: { total: number };
    currency: string;
    shipping: { estimated_delivery?: string };
    tracking_number: string | null;
  }>).map((o) => ({
    id:                 o.id,
    created_at:         o.created_at,
    status:             o.status,
    total:              o.pricing?.total ?? 0,
    currency:           o.currency ?? "CAD",
    estimated_delivery: o.shipping?.estimated_delivery ?? null,
    tracking_number:    o.tracking_number ?? null,
  }));

  return NextResponse.json({ orders });
}
