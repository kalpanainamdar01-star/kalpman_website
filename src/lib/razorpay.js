"use client";
// Online payment with Razorpay's checkout window (UPI, cards, net banking, wallets).
// The backend creates the payment, and checks Razorpay's signature before marking the order paid.

/** Loads Razorpay's checkout script once. */
function loadScript() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Opens the payment window for an order that is waiting for payment and resolves once the backend has
 * verified the payment. Rejects with a message the shopper can read if they close the window or it fails.
 */
export async function payOrder({ order, call, user, storeName = "Kalpaman Fashion" }) {
  if (!(await loadScript())) throw new Error("The payment window could not load. Please check your connection and try again.");
  const payment = await call("payments/create", "POST", { orderId: order.id });
  return new Promise((resolve, reject) => {
    let failure = "";
    const razorpay = new window.Razorpay({
      key: payment.keyId,
      order_id: payment.providerOrderId,
      amount: payment.amountPaise,
      currency: payment.currency,
      name: storeName,
      description: "Order " + payment.orderNumber,
      prefill: { name: user?.name || "", email: user?.email || "", contact: user?.phone || "" },
      notes: { orderNumber: payment.orderNumber },
      theme: { color: "#651831" },
      handler: async (result) => {
        try {
          await call("payments/verify", "POST", {
            orderId: order.id,
            providerOrderId: result.razorpay_order_id,
            providerPaymentId: result.razorpay_payment_id,
            signature: result.razorpay_signature,
          });
          resolve();
        } catch (e) {
          reject(new Error(e.message || "We could not confirm your payment. If money was taken, it will be confirmed shortly or refunded."));
        }
      },
      modal: {
        ondismiss: () => reject(new Error(failure || "Payment was not completed. Your order is saved; you can pay from My orders.")),
      },
    });
    // Razorpay keeps its window open so the shopper can retry; remember why the last try failed.
    razorpay.on("payment.failed", (event) => { failure = event?.error?.description ? `Payment failed: ${event.error.description}` : "Payment failed."; });
    razorpay.open();
  });
}

/** Minutes left to pay for an unpaid online order (the store cancels it after 30 minutes). */
export const PAY_WINDOW_MINUTES = 30;
export function minutesLeftToPay(order) {
  const ends = new Date(order.createdAt).getTime() + PAY_WINDOW_MINUTES * 60 * 1000;
  return Math.max(0, Math.ceil((ends - Date.now()) / 60000));
}
