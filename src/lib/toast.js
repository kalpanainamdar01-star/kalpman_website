/**
 * Small pop-up messages ("toasts") for the shop: toast("Address deleted") or toast("…", "error").
 * Any component can call it; <Toaster /> in the root layout shows them.
 */
export function toast(message, type = "success") {
  if (typeof window === "undefined" || !message) return;
  window.dispatchEvent(new CustomEvent("kalpaman:toast", { detail: { message, type } }));
}
