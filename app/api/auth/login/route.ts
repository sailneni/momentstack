import { NextRequest, NextResponse } from "next/server";
import { sql, initSchema } from "@/lib/db";
import { hashPassword, createUserToken, USER_COOKIE } from "@/lib/userAuth";

export async function POST(req: NextRequest) {
  let body: { email: string; password: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { email, password } = body;
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 422 });
  }

  try {
    await initSchema();
    const rows = await sql`
      SELECT id, password_hash, password_salt FROM users WHERE email = ${email.toLowerCase()}
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const user = rows[0] as { id: string; password_hash: string; password_salt: string };
    const hash = await hashPassword(password, user.password_salt);
    if (hash !== user.password_hash) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await sql`UPDATE users SET last_login = NOW() WHERE id = ${user.id}`;

    const token = await createUserToken(user.id);
    const res = NextResponse.json({ success: true }, { status: 200 });
    res.cookies.set(USER_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}
