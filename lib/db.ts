import { neon } from "@neondatabase/serverless";

const sql = neon((process.env.DATABASE_URL ?? "").trim());

export { sql };

let schemaReady = false;

export async function initSchema() {
  if (schemaReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status TEXT NOT NULL DEFAULT 'awaiting_payment',
      customer JSONB NOT NULL,
      shipping JSONB NOT NULL,
      items JSONB NOT NULL,
      pricing JSONB NOT NULL,
      shipping_method TEXT,
      tracking_number TEXT,
      notes TEXT,
      payment_method TEXT NOT NULL DEFAULT 'interac',
      payment_verified_at TIMESTAMPTZ,
      payment_verified_by TEXT,
      r2_files JSONB NOT NULL DEFAULT '[]',
      currency TEXT NOT NULL DEFAULT 'CAD',
      shipping_provider_ref TEXT,
      shipping_label_url TEXT,
      shipping_actual_cost NUMERIC
    )
  `;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'interac'`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_verified_at TIMESTAMPTZ`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_verified_by TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS r2_files JSONB NOT NULL DEFAULT '[]'`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_provider_ref TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_label_url TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_actual_cost NUMERIC`;
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      last_login TIMESTAMPTZ
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  schemaReady = true;
}

export type DbOrder = {
  id: string;
  created_at: string;
  status: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  shipping: {
    address: string;
    city: string;
    province: string;
    postalCode: string;
    estimated_delivery?: string;
    postage_type?: string;
    origin?: {
      address: string;
      city: string;
      province: string;
      postalCode: string;
      country: string;
    };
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
  pricing: {
    subtotal: number;
    tax: number;
    taxRate: number;
    shipping: number;
    total: number;
  };
  shipping_method?: string;
  tracking_number?: string;
  notes?: string;
  payment_method?: string;
  payment_verified_at?: string;
  payment_verified_by?: string;
  r2_files?: Array<{ key: string; filename: string; url: string; size?: number; lastModified?: string } | string>;
  currency: string;
  shipping_provider_ref?: string;
  shipping_label_url?: string;
  shipping_actual_cost?: number;
};

export async function insertOrder(order: DbOrder) {
  await initSchema();
  const customerJson = JSON.stringify(order.customer);
  const shippingJson = JSON.stringify(order.shipping);
  const itemsJson    = JSON.stringify(order.items);
  const pricingJson  = JSON.stringify(order.pricing);
  const r2FilesJson  = JSON.stringify(order.r2_files ?? []);
  await sql`
    INSERT INTO orders (id, created_at, status, customer, shipping, items, pricing, shipping_method, payment_method, r2_files, currency)
    VALUES (
      ${order.id},
      ${order.created_at},
      ${order.status},
      ${customerJson}::jsonb,
      ${shippingJson}::jsonb,
      ${itemsJson}::jsonb,
      ${pricingJson}::jsonb,
      ${order.shipping_method ?? null},
      ${order.payment_method ?? "interac"},
      ${r2FilesJson}::jsonb,
      ${order.currency}
    )
    ON CONFLICT (id) DO NOTHING
  `;
}

export async function getAllOrders(): Promise<DbOrder[]> {
  await initSchema();
  const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
  return rows as unknown as DbOrder[];
}

export async function getOrderById(id: string): Promise<DbOrder | null> {
  await initSchema();
  const rows = await sql`SELECT * FROM orders WHERE id = ${id}`;
  return (rows[0] as unknown as DbOrder) ?? null;
}

export async function updateOrder(
  id: string,
  patch: {
    status?: string;
    tracking_number?: string;
    notes?: string;
    payment_verified_at?: string;
    payment_verified_by?: string;
    r2_files?: Array<{ key: string; filename: string; url: string; size?: number; lastModified?: string } | string>;
    shipping_provider_ref?: string;
    shipping_label_url?: string;
    shipping_actual_cost?: number;
  }
) {
  await initSchema();
  if (patch.status !== undefined) {
    await sql`UPDATE orders SET status = ${patch.status} WHERE id = ${id}`;
  }
  if (patch.tracking_number !== undefined) {
    await sql`UPDATE orders SET tracking_number = ${patch.tracking_number} WHERE id = ${id}`;
  }
  if (patch.notes !== undefined) {
    await sql`UPDATE orders SET notes = ${patch.notes} WHERE id = ${id}`;
  }
  if (patch.payment_verified_at !== undefined) {
    await sql`UPDATE orders SET payment_verified_at = ${patch.payment_verified_at} WHERE id = ${id}`;
  }
  if (patch.payment_verified_by !== undefined) {
    await sql`UPDATE orders SET payment_verified_by = ${patch.payment_verified_by} WHERE id = ${id}`;
  }
  if (patch.r2_files !== undefined) {
    const json = JSON.stringify(patch.r2_files);
    await sql`UPDATE orders SET r2_files = ${json}::jsonb WHERE id = ${id}`;
  }
  if (patch.shipping_provider_ref !== undefined) {
    await sql`UPDATE orders SET shipping_provider_ref = ${patch.shipping_provider_ref} WHERE id = ${id}`;
  }
  if (patch.shipping_label_url !== undefined) {
    await sql`UPDATE orders SET shipping_label_url = ${patch.shipping_label_url} WHERE id = ${id}`;
  }
  if (patch.shipping_actual_cost !== undefined) {
    await sql`UPDATE orders SET shipping_actual_cost = ${patch.shipping_actual_cost} WHERE id = ${id}`;
  }
}

export async function getSetting(key: string): Promise<string | null> {
  await initSchema();
  const rows = await sql`SELECT value FROM settings WHERE key = ${key}`;
  return (rows[0] as { value: string } | undefined)?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await initSchema();
  await sql`
    INSERT INTO settings (key, value, updated_at)
    VALUES (${key}, ${value}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;
}

export async function getAllSettings(): Promise<Record<string, string>> {
  await initSchema();
  const rows = await sql`SELECT key, value FROM settings` as Array<{ key: string; value: string }>;
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
