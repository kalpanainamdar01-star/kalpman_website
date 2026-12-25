// Passes the shopper's wishlist, cart, address, checkout, order and return requests to the backend with their session token.
import { authedApi } from "@/lib/session";

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const allowed = {
  GET: [/^account\/profile$/, /^wishlist$/, /^cart$/, /^addresses$/, /^orders$/, /^returns$/, new RegExp("^orders/" + UUID + "(/(tracking|invoice))?$", "i")],
  POST: [/^wishlist\/items$/, /^cart\/items$/, /^addresses$/, /^checkout\/(summary|order)$/, /^payments\/(create|verify)$/,
    /^returns$/, /^account\/avatar$/, new RegExp("^orders/" + UUID + "/cancel$", "i"), new RegExp("^products/" + UUID + "/reviews$", "i")],
  PATCH: [new RegExp(`^cart/items/${UUID}$`, "i"), /^account\/profile$/, new RegExp(`^addresses/${UUID}(/default)?$`, "i")],
  DELETE: [/^account\/avatar$/, new RegExp(`^(wishlist|cart)/items/${UUID}$`, "i"), new RegExp(`^addresses/${UUID}$`, "i")],
};

async function forward(request, { params }) {
  const path = params.path.join("/");
  if (!allowed[request.method]?.some((pattern) => pattern.test(path)))
    return Response.json({ error: "Not found" }, { status: 404 });
  let body;
  if (path === "account/avatar" && request.method === "POST") {
    // Profile photo: one JPEG, PNG or WebP image up to 5 MB, passed on as a file.
    const form = await request.formData().catch(() => null);
    const file = form?.get("image");
    if (!file || typeof file === "string") return Response.json({ error: "Choose a photo to upload." }, { status: 400 });
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return Response.json({ error: "Choose a JPG, PNG or WebP photo." }, { status: 415 });
    if (file.size > 5 * 1024 * 1024) return Response.json({ error: "The photo must be 5 MB or smaller." }, { status: 413 });
    body = new FormData();
    body.append("image", file, file.name || "photo");
  } else if (request.method === "POST" || request.method === "PATCH") {
    body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return Response.json({ error: "Expected JSON" }, { status: 400 });
  }
  // Placing an order twice by double-clicking is prevented by the backend when this key repeats.
  const key = request.headers.get("idempotency-key");
  const headers = key && /^[A-Za-z0-9_-]{8,100}$/.test(key) ? { "Idempotency-Key": key } : undefined;
  // Query strings are passed on only for the order list (page and limit).
  const query = path === "orders" ? new URL(request.url).search.replace(/[^?&=a-z0-9]/gi, "") : "";
  const result = await authedApi("/" + path + query, { method: request.method, body, headers });
  if (!result.ok) return Response.json({ error: result.message || "Please try again.", code: result.code }, { status: result.status });
  return Response.json({ data: result.data, message: result.message });
}

export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
