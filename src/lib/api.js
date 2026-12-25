// Server-side client for the Kalpaman Fashion REST API. Only import this from server code
// (server components and route handlers): it can carry the shopper's access token.

export const API_URL = (process.env.API_URL || "http://localhost:5000/api/v1").replace(/\/+$/, "");

/**
 * Calls the backend and unwraps its `{ success, data, meta, error }` envelope.
 * Never throws: a network failure comes back as `{ ok: false, status: 503 }`.
 */
export async function api(path, { method = "GET", body, token, clientIp, revalidate = 60, headers: extra } = {}) {
  const headers = { Accept: "application/json", ...extra };
  // A FormData body (a photo upload) sets its own multipart Content-Type.
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  // Lets the backend rate-limit each shopper separately instead of this server as one client.
  if (process.env.INTERNAL_PROXY_SECRET && clientIp) {
    headers["X-Proxy-Secret"] = process.env.INTERNAL_PROXY_SECRET;
    headers["X-Client-IP"] = clientIp;
  }
  // Public GETs are cached briefly; anything personal or changing is never cached.
  const caching = token || method !== "GET" ? { cache: "no-store" } : { next: { revalidate } };
  try {
    const response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(isForm ? 30000 : 10000),
      ...caching,
    });
    const json = await response.json().catch(() => null);
    const details = json?.error?.details;
    return {
      ok: response.ok,
      status: response.status,
      data: json?.data,
      meta: json?.meta,
      code: json?.error?.code,
      // Show the first field problem ("Password must contain a number") rather than "Invalid request data".
      message: details?.[0]?.message || json?.error?.message || json?.message || "",
    };
  } catch {
    return { ok: false, status: 503, code: "API_UNAVAILABLE", message: "Our store is unavailable right now. Please try again shortly." };
  }
}
