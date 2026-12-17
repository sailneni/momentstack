import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const jar = await cookies();
  jar.delete("lk_admin_session");
  return NextResponse.json({ ok: true });
}
