import { NextRequest, NextResponse } from "next/server";
import { getAllSettings, setSetting } from "@/lib/db";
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

const ALLOWED_KEYS = new Set([
  "business_name",
  "business_address",
  "business_city",
  "business_province",
  "business_postal_code",
  "business_country",
]);

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const stored = await getAllSettings();
    // Merge with env var defaults so the UI always has values to show
    const settings: Record<string, string> = {
      business_name:        process.env.BUSINESS_NAME          ?? "",
      business_address:     process.env.BUSINESS_ADDRESS_LINE1 ?? "",
      business_city:        process.env.BUSINESS_CITY          ?? "",
      business_province:    process.env.BUSINESS_PROVINCE      ?? "",
      business_postal_code: process.env.BUSINESS_POSTAL_CODE   ?? "",
      business_country:     process.env.BUSINESS_COUNTRY       ?? "CA",
      ...stored,
    };
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("Settings fetch error:", err);
    return NextResponse.json({ error: "Could not load settings." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const writes: Promise<void>[] = [];
  for (const [key, value] of Object.entries(body)) {
    if (!ALLOWED_KEYS.has(key)) continue;
    if (typeof value !== "string") continue;
    writes.push(setSetting(key, value.trim()));
  }

  if (writes.length === 0) {
    return NextResponse.json({ error: "No valid settings to update." }, { status: 422 });
  }

  try {
    await Promise.all(writes);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Settings save error:", err);
    return NextResponse.json({ error: "Could not save settings." }, { status: 500 });
  }
}
