// Looks up a PIN code once per page visit: { pin, city, state, areas } or { error }.
const cache = new Map();

export async function lookupPin(pin) {
  if (!/^[1-9][0-9]{5}$/.test(pin)) return { error: "Enter a valid 6-digit PIN code." };
  if (!cache.has(pin)) {
    cache.set(pin, fetch(`/api/pincode/${pin}`).then((r) => r.json()).catch(() => ({ error: "PIN code lookup is unavailable right now." })));
  }
  return cache.get(pin);
}

/** The state as written in our state list (India Post sometimes differs in spelling or case). */
export function matchState(name, states) {
  const clean = (s) => String(s || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, "");
  return states.find((s) => clean(s) === clean(name)) || "";
}
