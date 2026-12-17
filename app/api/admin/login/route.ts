import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + (process.env.ADMIN_SECRET ?? "lk-dev-secret")).digest("hex");
}

export async function POST(req: NextRequest) {
  let body: { password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return NextResponse.json(
      { error: "Admin password not configured. Set ADMIN_PASSWORD in .env.local." },
      { status: 503 }
    );
  }

  if (!body.password || body.password !== adminPassword) {
    // Constant-time comparison would be ideal; acceptable for Phase 4
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  // Derive a session token from the hashed password so it's consistent
  const sessionToken = hashPassword(adminPassword);

  const jar = await cookies();
  jar.set("lk_admin_session", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours
  });

  return NextResponse.json({ ok: true });
}
