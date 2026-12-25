// Form rules shared by the login, register and enquiry forms and the /api/shop route.

export const PASSWORD_MIN = 5;
/** Letters, spaces and . ' - only, starting with a letter. */
export const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** An Indian mobile number: 10 digits starting 6-9. */
export const PHONE_RE = /^[6-9]\d{9}$/;

/** Keeps the 10-digit mobile number, dropping spaces, dashes and a leading +91 or 0. */
export function toPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length > 10 && /^(91|0)/.test(digits) ? digits.slice(-10) : digits;
}

export function nameError(value) {
  const name = String(value || "").trim();
  if (!name) return "Enter your name.";
  if (name.length > 60) return "Name is too long.";
  if (!NAME_RE.test(name)) return "Name can contain letters only — no numbers or symbols.";
  if (name.replace(/[^A-Za-z]/g, "").length < 2) return "Name is too short.";
  return "";
}

export function phoneError(value) {
  if (!value) return "Enter your mobile number.";
  if (!PHONE_RE.test(value)) return "Enter a valid 10-digit mobile number.";
  return "";
}

export function emailError(value) {
  if (!value) return "Enter your email address.";
  if (!EMAIL_RE.test(value)) return "Enter a valid email, like name@example.com.";
  return "";
}

/**
 * Removes characters a field does not accept as they are typed or pasted.
 * Returns a short warning when something was removed, otherwise "".
 */
export function cleanInput(el) {
  let clean;
  if (el.name === "name") clean = el.value.replace(/[^A-Za-z .'-]/g, "");
  else if (el.name === "phone") clean = toPhone(el.value).slice(0, 10);
  else return "";
  if (clean === el.value) return "";
  el.value = clean;
  return el.name === "name" ? "Name can contain letters only." : "Mobile number can contain digits only.";
}

/** A new password: at least PASSWORD_MIN characters, with a letter and a number (the backend asks the same). */
export function passwordError(value) {
  const password = String(value || "");
  if (!password) return "Enter a password.";
  if (password.length < PASSWORD_MIN) return `Password must be at least ${PASSWORD_MIN} characters.`;
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return "Use at least one letter and one number, e.g. saree5.";
  return "";
}
