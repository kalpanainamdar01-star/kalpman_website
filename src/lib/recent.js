// "Recently viewed": product ids kept in this browser only (newest first, at most 12).
const KEY = "kalpamanRecent";
const MAX = 12;

export function readRecent() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function rememberViewed(id) {
  try {
    localStorage.setItem(KEY, JSON.stringify([id, ...readRecent().filter((x) => x !== id)].slice(0, MAX)));
  } catch {}
}
