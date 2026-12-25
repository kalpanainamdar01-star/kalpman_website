import { api } from "@/lib/api";
import { emailError, nameError, passwordError, phoneError, toPhone } from "@/lib/validation";
import { authedApi, clearSession, clientIp, refreshTokenCookie, saveSession } from "@/lib/session";

const error = (message, status = 400) => Response.json({ error: message }, { status });
// Only a Cloudinary photo link is passed to the page.
const photo = (url) => (typeof url === "string" && url.startsWith("https://res.cloudinary.com/") ? url : "");
const publicUser = (user) => ({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "", avatarUrl: photo(user?.avatarUrl) });

/** The shopper's account with their wishlist and cart, or an empty session. */
export async function GET() {
  const me = await authedApi("/auth/me");
  if (!me.ok) {
    if (me.status !== 401) return error(me.message || "Session unavailable", 503);
    return Response.json({ user: null, wishlist: [], cart: { items: [], itemCount: 0, subtotalPaise: 0 } });
  }
  const [wishlist, cart] = await Promise.all([authedApi("/wishlist"), authedApi("/cart")]);
  return Response.json({
    user: publicUser(me.data),
    wishlist: wishlist.ok ? wishlist.data : [],
    cart: cart.ok ? cart.data : { items: [], itemCount: 0, subtotalPaise: 0 },
  });
}

export async function POST(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return error("Expected JSON");
  const body = await request.json().catch(() => null);
  if (!body || Object.values(body).some((v) => typeof v !== "string" || v.length > 5000))
    return error("Check your form entries.");
  const { action, name = "", message = "", password = "" } = body;
  const email = body.email?.trim().toLowerCase() || "";

  const phone = toPhone(body.phone);
  const badName = nameError(name);
  const badPhone = phoneError(phone);

  if (action === "Enquiry") {
    if (badName || badPhone) return error(badName || badPhone);
    if (!message.trim()) return error("Tell us what you are looking for.");
    const result = await api("/contact", {
      method: "POST",
      body: { name: name.trim(), phone: phone.trim(), message: message.trim(), ...(email ? { email } : {}) },
      clientIp: clientIp(),
    });
    if (!result.ok) return error(result.message || "Unable to send your enquiry.", result.status);
    return Response.json({ saved: true });
  }

  // Forgot password: the backend emails a reset link. The answer is the same whether or not the account exists.
  if (action === "Forgot") {
    if (emailError(email)) return error(emailError(email));
    const result = await api("/auth/forgot-password", { method: "POST", body: { email }, clientIp: clientIp() });
    if (!result.ok && result.status !== 404) return error(result.message || "Please try again.", result.status);
    return Response.json({ sent: true });
  }

  // Reset password: the token from the emailed link and the new password.
  if (action === "Reset") {
    const token = typeof body.token === "string" ? body.token.trim() : "";
    if (token.length < 10) return error("This reset link is incomplete. Please ask for a new one.");
    if (passwordError(password)) return error(passwordError(password));
    const result = await api("/auth/reset-password", { method: "POST", body: { token, password }, clientIp: clientIp() });
    if (!result.ok) {
      if (result.code === "INVALID_RESET_LINK" || result.status === 401) return error("This reset link has expired or was already used. Please ask for a new one.", 400);
      return error(result.message || "Please try again.", result.status);
    }
    return Response.json({ reset: true });
  }

  if (action === "Logout") {
    await authedApi("/auth/logout", { method: "POST", body: { refreshToken: refreshTokenCookie() || undefined } });
    clearSession();
    return Response.json({ user: null });
  }

  if (action === "Login" || action === "Register") {
    if (!email || !password) return error("Enter your email and password.");
    if (emailError(email)) return error(emailError(email));
    if (action === "Register") {
      if (badName || badPhone) return error(badName || badPhone);
      if (passwordError(password)) return error(passwordError(password));
    }
    const payload = action === "Login"
      ? { email, password }
      : { email, password, name: name.trim(), phone: phone.trim() };
    const result = await api(action === "Login" ? "/auth/login" : "/auth/register", {
      method: "POST", body: payload, clientIp: clientIp(),
    });
    if (!result.ok) {
      if (result.code === "EMAIL_ALREADY_EXISTS") return error("Account already exists. Please log in.", 409);
      if (result.code === "INVALID_CREDENTIALS") return error("Incorrect email or password.", 401);
      return error(result.message || "Please try again.", result.status);
    }
    saveSession(result.data);
    return Response.json({ user: publicUser(result.data.user) });
  }

  return error("Unknown action");
}
