import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken, USER_COOKIE } from "@/lib/userAuth";
import { sql, initSchema } from "@/lib/db";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(USER_COOKIE)?.value;
  if (!token) return NextResponse.json({ user: null });

  const payload = await verifyUserToken(token);
  if (!payload) return NextResponse.json({ user: null });

  try {
    await initSchema();
    const rows = await sql`
      SELECT id, email, first_name, last_name
      FROM users
      WHERE id = ${payload.userId}::uuid
    `;
    const u = rows[0] as
      | { id: string; email: string; first_name: string; last_name: string }
      | undefined;
    if (!u) return NextResponse.json({ user: null });
    return NextResponse.json({
      user: { id: u.id, email: u.email, firstName: u.first_name, lastName: u.last_name },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
