import { NextRequest, NextResponse } from "next/server";

async function sha256hex(message: string): Promise<string> {
  const msgBytes = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect all /admin routes except the login page itself
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const sessionToken = req.cookies.get("lk_admin_session")?.value;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!sessionToken || !adminPassword) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }

    const expected = await sha256hex(
      adminPassword + (process.env.ADMIN_SECRET ?? "lk-dev-secret")
    );

    if (sessionToken !== expected) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
