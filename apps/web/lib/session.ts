export function isProtectedPath(pathname: string) {
  return pathname === "/app" || pathname.startsWith("/app/") || pathname === "/onboarding";
}
