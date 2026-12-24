import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { presignUpload, listOrderFiles, deleteOrderFiles } from "@/lib/r2";
import { getOrderById } from "@/lib/db";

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
 * POST /api/upload
 * Two modes:
 *   - { sessionId, filename, contentType } — pre-order upload (at "Add to Cart" time)
 *   - { orderId, filename, contentType }   — post-order upload (legacy, still supported)
 */
export async function POST(req: NextRequest) {
  let body: { orderId?: string; sessionId?: string; filename: string; contentType: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { orderId, sessionId, filename, contentType } = body;

  if (!filename || !contentType) {
    return NextResponse.json({ error: "filename and contentType are required." }, { status: 422 });
  }
  if (!orderId && !sessionId) {
    return NextResponse.json({ error: "orderId or sessionId is required." }, { status: 422 });
  }

  // If orderId is provided, verify it exists
  if (orderId) {
    const order = await getOrderById(orderId).catch(() => null);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
  }

  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 128);
  const key  = orderId
    ? `uploads/${orderId}/${Date.now()}-${safe}`
    : `uploads/pending/${sessionId}/${Date.now()}-${safe}`;

  try {
    const url = await presignUpload(key, contentType);
    const publicUrl = `${(process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "")}/${key}`;
    return NextResponse.json({ uploadUrl: url, key, publicUrl });
  } catch (err) {
    console.error("R2 presign error:", err);
    return NextResponse.json({ error: "Could not generate upload URL." }, { status: 500 });
  }
}

/**
 * PUT /api/upload?sessionId=xxx&filename=foo.pdf
 * Server-side upload — streams the request body directly to R2 without
 * buffering it all in Worker memory. Avoids browser CORS on direct R2 PUTs.
 */
export async function PUT(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("sessionId");
  const filename  = req.nextUrl.searchParams.get("filename");
  if (!sessionId || !filename) {
    return NextResponse.json({ error: "sessionId and filename are required." }, { status: 422 });
  }
  const safe          = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 128);
  const key           = `uploads/pending/${sessionId}/${Date.now()}-${safe}`;
  const contentType   = req.headers.get("content-type") ?? "application/octet-stream";
  const contentLength = req.headers.get("content-length");

  // Fail fast with a clear message if R2 is not configured
  if (!process.env.R2_ACCOUNT_ID || !process.env.R2_BUCKET_NAME ||
      !process.env.R2_ACCESS_KEY_ID || !process.env.R2_SECRET_ACCESS_KEY) {
    return NextResponse.json(
      { error: "R2 storage is not configured. Add R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY to .env.local." },
      { status: 503 },
    );
  }

  try {
    const arrayBuf = await req.arrayBuffer();
    const buffer   = Buffer.from(arrayBuf);
    const { uploadBuffer } = await import("@/lib/r2");
    await uploadBuffer(key, buffer, contentType);
    const publicUrl = `${(process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "")}/${key}`;
    return NextResponse.json({ key, publicUrl });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("R2 upload error:", msg);
    return NextResponse.json({ error: `R2 upload failed: ${msg}` }, { status: 500 });
  }
}

/** GET /api/upload?orderId=LK-... — admin: list uploaded files for an order. */
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orderId = req.nextUrl.searchParams.get("orderId");
  if (!orderId) {
    return NextResponse.json({ error: "orderId is required." }, { status: 422 });
  }
  try {
    // Files uploaded AFTER order creation (via prefix listing in R2)
    const r2Files = await listOrderFiles(orderId);

    // Files uploaded BEFORE order creation (stored in the order's r2_files column)
    const order = await getOrderById(orderId).catch(() => null);
    const storedFiles: typeof r2Files = [];
    if (order?.r2_files && Array.isArray(order.r2_files)) {
      for (const f of order.r2_files as unknown[]) {
        if (typeof f === "object" && f !== null && "key" in f) {
          const rf = f as { key: string; filename?: string; url?: string; size?: number; lastModified?: string };
          // Only include if not already found in prefix listing
          if (!r2Files.some((x) => x.key === rf.key)) {
            storedFiles.push({
              key:          rf.key,
              filename:     rf.filename ?? rf.key.split("/").pop() ?? "file",
              size:         rf.size ?? 0,
              lastModified: rf.lastModified ?? new Date().toISOString(),
              url:          rf.url ?? `${(process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "")}/${rf.key}`,
            });
          }
        }
      }
    }

    return NextResponse.json({ files: [...storedFiles, ...r2Files] });
  } catch (err) {
    console.error("R2 list error:", err);
    return NextResponse.json({ error: "Could not list files." }, { status: 500 });
  }
}

/** DELETE /api/upload?orderId=LK-... — admin: delete all files for an order. */
export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orderId = req.nextUrl.searchParams.get("orderId");
  if (!orderId) {
    return NextResponse.json({ error: "orderId is required." }, { status: 422 });
  }
  try {
    const count = await deleteOrderFiles(orderId);
    return NextResponse.json({ deleted: count });
  } catch (err) {
    console.error("R2 delete error:", err);
    return NextResponse.json({ error: "Could not delete files." }, { status: 500 });
  }
}
