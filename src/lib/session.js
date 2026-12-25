// Shopper session for route handlers: the backend's JWTs live only in httpOnly cookies.
import { cookies, headers } from "next/headers";
import { api } from "@/lib/api";

const ACCESS = "kalpaman_at";
const REFRESH = "kalpaman_rt";

function secondsLeft(jwt, fallback) {
  try {
    const { exp } = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"));
    return Math.max(60, Math.floor(exp - Date.now() / 1000));
  } catch {
    return fallback;
  }
}

export function clientIp() {
  const list = headers();
  return list.get("x-forwarded-for")?.split(",")[0].trim() || list.get("x-real-ip") || "";
}

export function saveSession({ accessToken, refreshToken }) {
  const secure = process.env.NODE_ENV === "production";
  const base = { httpOnly: true, sameSite: "lax", secure, path: "/" };
  cookies().set(ACCESS, accessToken, { ...base, maxAge: secondsLeft(accessToken, 900) });
  cookies().set(REFRESH, refreshToken, { ...base, maxAge: secondsLeft(refreshToken, 2592000) });
}

export function clearSession() {
  cookies().delete(ACCESS);
  cookies().delete(REFRESH);
}

export const refreshTokenCookie = () => cookies().get(REFRESH)?.value || "";

async function refresh() {
  const refreshToken = refreshTokenCookie();
  if (!refreshToken) return "";
  const result = await api("/auth/refresh", { method: "POST", body: { refreshToken }, clientIp: clientIp() });
  if (!result.ok) {
    // Only a rejected token ends the session; a backend outage keeps the shopper signed in.
    if (result.status === 401) clearSession();
    return "";
  }
  saveSession(result.data);
  return result.data.accessToken;
}

/**
 * Calls the API as the signed-in shopper, renewing an expired access token once.
 * Returns 401 when nobody is signed in.
 */
export async function authedApi(path, options = {}) {
  let token = cookies().get(ACCESS)?.value || (await refresh());
  if (!token) return { ok: false, status: 401, code: "UNAUTHORIZED", message: "Please log in first." };
  let result = await api(path, { ...options, token, clientIp: clientIp() });
  // A wrong current password (changing the password) is not an expired session.
  if (result.status === 401 && result.code !== "INVALID_CURRENT_PASSWORD") {
    token = await refresh();
    if (!token) return { ok: false, status: 401, code: "UNAUTHORIZED", message: "Your session has ended. Please log in again." };
    result = await api(path, { ...options, token, clientIp: clientIp() });
  }
  return result;
}
