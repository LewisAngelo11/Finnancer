import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isProtectedPath } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const authHeaders = new Headers();
  const authCookies: Parameters<SetAllCookies>[0] = [];

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          authCookies.push(...cookiesToSet);
          Object.entries(headers).forEach(([name, value]) => authHeaders.set(name, value));
        },
      },
    },
  );

  let response: NextResponse;
  if (isProtectedPath(request.nextUrl.pathname)) {
    // Una sesión revocada todavía puede tener un JWT con firma y fecha válidas.
    const { data } = await supabase.auth.getUser();
    response = data.user
      ? NextResponse.next({ request })
      : NextResponse.redirect(new URL("/", request.url));
  } else {
    await supabase.auth.getClaims();
    response = NextResponse.next({ request });
  }

  authCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  authHeaders.forEach((value, name) => response.headers.set(name, value));
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
