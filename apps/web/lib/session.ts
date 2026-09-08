const SESSION_KEY = "finnancer-session";

export function markSessionActive() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, "1");
}

export function clearSessionActive() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}

export function hasLocalSession(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SESSION_KEY) === "1";
}