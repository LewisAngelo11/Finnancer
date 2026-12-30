import { isProtectedPath } from "@/lib/session";

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  cache?: RequestCache;
  signal?: AbortSignal;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
  fallback = "No se pudo completar la solicitud.",
): Promise<T> {
  const response = await fetch(path, {
    method: options.method ?? "GET",
    cache: options.cache,
    signal: options.signal,
    headers:
      options.body === undefined
        ? undefined
        : { "Content-Type": "application/json" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      isProtectedPath(window.location.pathname)
    ) {
      window.location.replace("/");
    }

    const message =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof data.error === "string"
        ? data.error
        : fallback;

    throw new ApiError(message);
  }

  return data as T;
}
