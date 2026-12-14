import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PAGE_PREFIXES = [
  "/dashboard",
  "/checklist",
  "/profile",
  "/matchmaking",
  "/platforms",
  "/assessment",
  "/readiness-score",
  "/privacy-consent",
  "/paket",
  "/pendampingan",
  "/sertifikat",
  "/bantuan",
  "/template",
  "/sertifikat",
  "/laporan-terverifikasi",
  "/timeline",
];

function isProtectedPage(pathname: string): boolean {
  return PROTECTED_PAGE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function hasValidSessionShape(token?: string): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    const json = atob(base64);
    const payload = JSON.parse(json) as { sub?: string; exp?: number };
    if (!payload?.sub) return false;
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function applyNoCacheHeaders(res: NextResponse): NextResponse {
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.headers.set("Pragma", "no-cache");
  res.headers.set("Expires", "0");
  res.headers.set("Vary", "Cookie");
  return res;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/templates") || pathname.startsWith("/api/report")) {
    const token = request.cookies.get("scout_session")?.value;
    if (!hasValidSessionShape(token)) {
      return applyNoCacheHeaders(
        NextResponse.json(
          { success: false, message: "Sesi Anda telah berakhir. Silakan masuk kembali." },
          { status: 401 }
        )
      );
    }
    return applyNoCacheHeaders(NextResponse.next());
  }

  if (isProtectedPage(pathname)) {
    const token = request.cookies.get("scout_session")?.value;
    if (!hasValidSessionShape(token)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("authRequired", "1");
      return applyNoCacheHeaders(NextResponse.redirect(loginUrl));
    }
    if (pathname === "/template" || pathname.startsWith("/template/")) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL("/checklist", request.url)));
    }
    // Pastikan halaman terautentikasi tidak disimpan di cache browser agar tombol Back setelah logout tidak menampilkan data lama
    return applyNoCacheHeaders(NextResponse.next());
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/checklist/:path*",
    "/profile/:path*",
    "/matchmaking/:path*",
    "/platforms/:path*",
    "/assessment/:path*",
    "/readiness-score/:path*",
    "/privacy-consent/:path*",
    "/paket/:path*",
    "/pendampingan/:path*",
    "/sertifikat/:path*",
    "/bantuan/:path*",
    "/template/:path*",
    "/sertifikat/:path*",
    "/laporan-terverifikasi/:path*",
    "/timeline/:path*",
    "/api/templates/:path*",
    "/api/report/:path*",
  ],
};
