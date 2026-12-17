import { NextRequest, NextResponse } from "next/server";
import { sql, initSchema } from "@/lib/db";
import { hashPassword, generateSalt, createUserToken, USER_COOKIE } from "@/lib/userAuth";

export async function POST(req: NextRequest) {
  let body: { firstName: string; lastName: string; email: string; password: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { firstName, lastName, email, password } = body;
  if (!firstName || !lastName || !email || !password) {
    return NextResponse.json({ error: "All fields are required." }, { status: 422 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 422 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 422 });
  }

  try {
    await initSchema();
    const existing = await sql`SELECT id FROM users WHERE email = ${email.toLowerCase()}`;
    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const salt = generateSalt();
    const hash = await hashPassword(password, salt);

    const rows = await sql`
      INSERT INTO users (email, password_hash, password_salt, first_name, last_name)
      VALUES (${email.toLowerCase()}, ${hash}, ${salt}, ${firstName}, ${lastName})
      RETURNING id
    `;

    const userId = rows[0].id as string;
    const token = await createUserToken(userId);

    const res = NextResponse.json({ success: true, userId }, { status: 201 });
    res.cookies.set(USER_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
