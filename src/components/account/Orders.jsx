"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Img from "@/components/ui/ProductImage";
import { useShop } from "@/lib/shop-context";
import { EASE, gsap, motionOK, useGSAP } from "@/lib/motion";
import { minutesLeftToPay, payOrder } from "@/lib/razorpay";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });
export const money = (paise) => rupees.format((paise || 0) / 100);
const date = (value, withTime) => new Date(value).toLocaleString("en-IN", withTime
  ? { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }
  : { day: "numeric", month: "short", year: "numeric" });

const STATUS = {
  PENDING_PAYMENT: ["Awaiting payment", "wait"], CONFIRMED: ["Confirmed", "ok"], PROCESSING: ["Being prepared", "ok"],
  PACKED: ["Packed", "ok"], SHIPPED: ["Shipped", "go"], DELIVERED: ["Delivered", "done"], CANCELLED: ["Cancelled", "off"],
};
const CANCELLABLE = ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING"];
const STEPS = ["CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];

/** What the shopper should read about the payment, e.g. "Paid online" or "Pay on delivery". */
function paymentLabel(order) {
  const online = order.paymentMethod === "RAZORPAY";
  switch (order.paymentStatus) {
    case "SUCCESS": return [online ? "Paid online" : "Paid on delivery", "done"];
    case "REFUNDED": return ["Refunded", "done"];
    case "EXPIRED": return ["Payment time ran out", "off"];
    case "FAILED": return [order.status === "CANCELLED" ? "Not charged" : "Payment failed", "off"];
    default: return online ? ["Not paid yet", "wait"] : ["Pay on delivery", "ok"];
  }
}
const nice = (value = "") => value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, " ");
const returnLabel = (status) => ({ REQUESTED: "Requested – we will contact you", APPROVED: "Approved – pickup being arranged", REJECTED: "Not approved", RECEIVED: "Received", REFUNDED: "Refunded", COMPLETED: "Completed" }[status] || nice(status));
const refundLabel = (status) => ({ PENDING: "Refund in progress", PROCESSING: "Refund in progress", PROCESSED: "Refunded", COMPLETED: "Refunded", SUCCESS: "Refunded", FAILED: "Refund failed – we will contact you" }[status] || status);

const Badge = ({ children, tone }) => <span className={"acBadge " + tone}>{children}</span>;

/** Sign-in gate shared by the account pages. */
function useAccount() {
  const shop = useShop();
  const gate = !shop.sessionReady
    ? <main className="checkout"><p className="coNote">Loading your account…</p></main>
    : !shop.user
      ? <main className="checkout coDone"><div className="coStep">
          <h1>Log in to see your orders</h1>
          <p>Track deliveries, pay for an order, download invoices and request returns.</p>
          <button type="button" className="coPrimary" onClick={() => shop.open("Login")}>Log in</button>
        </div></main>
      : null;
  return { ...shop, gate };
}

/** A product photo and link for an order line, when the style is still in the catalogue. */
function useLineProduct() {
  const { products } = useShop();
  return (variantId) => products.find((p) => p.variants.some((v) => v.id === variantId)) || null;
}

/** "Pay now" for an online order that has not been paid yet. */
function PayNow({ order, settings, onPaid }) {
  const { call, user } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [left, setLeft] = useState(() => minutesLeftToPay(order));
  useEffect(() => {
    const timer = setInterval(() => setLeft(minutesLeftToPay(order)), 30000);
    return () => clearInterval(timer);
  }, [order]);
  if (order.status !== "PENDING_PAYMENT" || order.paymentMethod !== "RAZORPAY") return null;
  if (!settings.onlinePaymentReady) return <p className="coError">Online payment is not available right now. Please contact us to complete this order.</p>;
  if (left === 0) return <p className="coNote">The time to pay has passed. This order will be cancelled shortly and nothing was charged.</p>;
  async function go() {
    setBusy(true);
    setError("");
    try { await payOrder({ order, call, user, storeName: settings.name || "Kalpaman Fashion" }); onPaid(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="acPay">
      <button type="button" className="coPrimary" disabled={busy} onClick={go}>{busy ? "Opening payment…" : `Pay ${money(order.totalPaise)} now`}</button>
      <small>Pay within {left} {left === 1 ? "minute" : "minutes"} to keep this order.</small>
      {error && <p role="alert" className="coError">{error}</p>}
    </div>
  );
}

/* ---------------- My orders ---------------- */
export function OrdersList({ settings }) {
  const { gate, user, call } = useAccount();
  const lineProduct = useLineProduct();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const root = useRef(null);

  const load = () => call("orders?limit=50").then((list) => setOrders(list || [])).catch((e) => setError(e.message || "Your orders could not be loaded."));
  useEffect(() => { if (user) load(); }, [user]);
  useGSAP(() => {
    if (!motionOK() || !orders?.length) return;
    gsap.fromTo(".acOrder", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: EASE, clearProps: "opacity,visibility,transform" });
  }, { scope: root, dependencies: [orders?.length] });

  if (gate) return gate;
  return (
    <main className="checkout account" ref={root}>
      <h1 className="coTitle">My orders</h1>
      {error && <p role="alert" className="coError">{error}</p>}
      {!orders && !error && <p className="coNote">Loading your orders…</p>}
      {orders && !orders.length && (
        <div className="coStep acEmpty">
          <h2>No orders yet</h2>
          <p>When you place an order, you can follow it here.</p>
          <Link className="coPrimary" href="/collections">Start shopping</Link>
        </div>
      )}
      <div className="acOrders">
        {orders?.map((order) => {
          const [status, tone] = STATUS[order.status] || [order.status, "ok"];
          const [pay, payTone] = paymentLabel(order);
          const names = order.items.map((i) => i.nameSnapshot);
          return (
            <article key={order.id} className="coStep acOrder">
              <header>
                <div><strong>Order {order.orderNumber}</strong><small>Placed {date(order.createdAt)}</small></div>
                <div className="acBadges"><Badge tone={tone}>{status}</Badge><Badge tone={payTone}>{pay}</Badge></div>
              </header>
              <div className="acThumbs">
                {order.items.slice(0, 4).map((item) => {
                  const product = lineProduct(item.variantId);
                  return <Img key={item.id} src={product?.img || "/images/kalpaman-logo.png"} alt="" width={56} height={70} />;
                })}
                <p>{names.slice(0, 2).join(", ")}{names.length > 2 ? ` and ${names.length - 2} more` : ""}</p>
              </div>
              <footer>
                <b>{money(order.totalPaise)}</b>
                <PayNow order={order} settings={settings} onPaid={load} />
                <Link className="coLink" href={`/account/orders/${order.id}`}>View details →</Link>
              </footer>
            </article>
          );
        })}
      </div>
    </main>
  );
}

/* ---------------- One order ---------------- */
function ReturnForm({ order, settings, onDone, call }) {
  const [picked, setPicked] = useState({});
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    const items = Object.entries(picked).filter(([, q]) => q > 0).map(([orderItemId, quantity]) => ({ orderItemId, quantity }));
    if (!items.length) return setError("Choose at least one item to return.");
    setBusy(true);
    setError("");
    try { await call("returns", "POST", { orderId: order.id, reason, items }); onDone(); }
    catch (e) { setError(e.message || "The return could not be requested."); }
    finally { setBusy(false); }
  }
  return (
    <form className="acReturn" onSubmit={submit}>
      <p className="coNote">Returns are accepted within {settings.returnWindowDays} days of delivery. Choose the items and tell us why.</p>
      {order.items.map((item) => (
        <label key={item.id} className="acReturnLine">
          <input type="checkbox" checked={(picked[item.id] || 0) > 0}
            onChange={(e) => setPicked((p) => ({ ...p, [item.id]: e.target.checked ? item.quantity : 0 }))} />
          <span>{item.nameSnapshot}{item.sizeSnapshot ? ` (${item.sizeSnapshot})` : ""}</span>
          {item.quantity > 1 && (picked[item.id] || 0) > 0 && (
            <select value={picked[item.id]} onChange={(e) => setPicked((p) => ({ ...p, [item.id]: Number(e.target.value) }))} aria-label="Quantity to return">
              {Array.from({ length: item.quantity }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
            </select>
          )}
        </label>
      ))}
      <label className="acReason">Reason
        <select required value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="" disabled>Select a reason</option>
          <option>Size does not fit</option><option>Colour or design different from the photos</option>
          <option>Damaged or defective</option><option>Received the wrong item</option><option>Changed my mind</option>
        </select>
      </label>
      {error && <p role="alert" className="coError">{error}</p>}
      <button className="coPrimary" disabled={busy}>{busy ? "Sending…" : "Request return"}</button>
    </form>
  );
}

export function OrderDetail({ id, settings }) {
  const { gate, user, call, open } = useAccount();
  const lineProduct = useLineProduct();
  const [order, setOrder] = useState(null);
  const [returns, setReturns] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [returning, setReturning] = useState(false);
  const root = useRef(null);

  const load = () => Promise.all([call("orders/" + id), call("returns").catch(() => [])])
    .then(([o, r]) => { setOrder(o); setReturns((r || []).filter((x) => x.orderId === id || x.order?.id === id)); })
    .catch((e) => setError(e.message || "This order could not be loaded."));
  useEffect(() => { if (user) load(); }, [user, id]);
  useGSAP(() => {
    if (!motionOK() || !order) return;
    gsap.fromTo(".acCol > *", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: EASE, clearProps: "opacity,visibility,transform" });
  }, { scope: root, dependencies: [!!order] });

  if (gate) return gate;
  if (error) return <main className="checkout"><p role="alert" className="coError">{error}</p><Link className="coLink" href="/account/orders">← My orders</Link></main>;
  if (!order) return <main className="checkout"><p className="coNote">Loading your order…</p></main>;

  const [status, tone] = STATUS[order.status] || [order.status, "ok"];
  const [pay, payTone] = paymentLabel(order);
  const reached = STEPS.indexOf(order.status === "PROCESSING" ? "CONFIRMED" : order.status);
  const address = order.addressSnapshot || {};
  const codFee = order.shippingPaise; // shipping and COD handling are stored together
  const deliveredAt = order.statusHistory?.findLast?.((h) => h.toStatus === "DELIVERED")?.createdAt;
  const canReturn = order.status === "DELIVERED" && settings.returnWindowDays > 0 && !returns.some((r) => ["REQUESTED", "APPROVED"].includes(r.status))
    && (!deliveredAt || Date.now() - new Date(deliveredAt).getTime() < settings.returnWindowDays * 86400000);

  async function cancel() {
    const paid = order.paymentStatus === "SUCCESS";
    if (!window.confirm(paid ? "Cancel this order? Your payment will be refunded." : "Cancel this order?")) return;
    setBusy(true);
    setError("");
    try {
      const result = await call(`orders/${order.id}/cancel`, "POST", {});
      setNotice(result?.refundQueued ? `Order cancelled. A refund of ${money(order.totalPaise)} is on its way to your original payment method.` : "Order cancelled.");
      await load();
    } catch (e) { setNotice(""); setError(e.message || "This order can no longer be cancelled."); }
    finally { setBusy(false); }
  }

  return (
    <main className="checkout account" ref={root}>
      <Link className="coLink acBack" href="/account/orders">← My orders</Link>
      <div className="acHead">
        <div><h1 className="coTitle">Order {order.orderNumber}</h1><small>Placed {date(order.createdAt, true)}</small></div>
        <div className="acBadges"><Badge tone={tone}>{status}</Badge><Badge tone={payTone}>{pay}</Badge></div>
      </div>
      {notice && <p className="acNotice">{notice}</p>}

      <div className="coGrid">
        <div className="acCol">
          {order.status !== "CANCELLED" && order.status !== "PENDING_PAYMENT" && (
            <section className="coStep">
              <ol className="acSteps">
                {STEPS.map((step, i) => <li key={step} className={i <= reached ? "on" : ""}><span>{i < reached || order.status === "DELIVERED" ? "✓" : i + 1}</span>{STATUS[step][0]}</li>)}
              </ol>
              {order.shipments?.map((s) => (
                <p key={s.id} className="acShip">
                  {s.provider && <>Courier: <b>{s.provider}</b> · </>}{s.awb && <>Tracking no. <b>{s.awb}</b> · </>}{nice(s.status)}
                  {s.trackingUrl && /^https?:/i.test(s.trackingUrl) && <> · <a href={s.trackingUrl} target="_blank" rel="noopener noreferrer">Track package →</a></>}
                </p>
              ))}
            </section>
          )}

          <section className="coStep">
            <h2>Items</h2>
            <ul className="coLines">
              {order.items.map((item) => {
                const product = lineProduct(item.variantId);
                return (
                  <li key={item.id}>
                    <Img src={product?.img || "/images/kalpaman-logo.png"} alt="" width={72} height={90} />
                    <div>
                      {product ? <Link href={product.href}><strong>{item.nameSnapshot}</strong></Link> : <strong>{item.nameSnapshot}</strong>}
                      <small>{[item.sizeSnapshot, item.colourSnapshot].filter(Boolean).join(" · ") || "One size"} · Qty {item.quantity}</small>
                    </div>
                    <div className="coLineEnd"><b>{money(item.pricePaise * item.quantity)}</b></div>
                  </li>
                );
              })}
            </ul>
          </section>

          {(order.statusHistory?.length > 0) && (
            <section className="coStep">
              <h2>Order history</h2>
              <ol className="acTimeline">
                {order.statusHistory.map((h, i) => <li key={i}><b>{STATUS[h.toStatus]?.[0] || h.toStatus}</b>{h.note && <span>{h.note}</span>}<small>{date(h.createdAt, true)}</small></li>)}
              </ol>
            </section>
          )}

          {(canReturn || returns.length > 0) && (
            <section className="coStep">
              <h2>Returns</h2>
              {returns.map((r) => <p key={r.id} className="acShip">Return requested {date(r.createdAt)} · <b>{returnLabel(r.status)}</b>{r.reason ? ` · ${r.reason}` : ""}</p>)}
              {canReturn && (returning
                ? <ReturnForm order={order} settings={settings} call={call} onDone={() => { setReturning(false); setNotice("Return requested. We will contact you to arrange the pickup."); load(); }} />
                : <button type="button" className="coLink" onClick={() => setReturning(true)}>Return items from this order</button>)}
            </section>
          )}
        </div>

        <aside className="coSummary acCol">
          <h2>Payment</h2>
          <dl>
            <div><dt>Method</dt><dd>{order.paymentMethod === "RAZORPAY" ? "Online (Razorpay)" : "Cash on delivery"}</dd></div>
            <div><dt>Status</dt><dd>{pay}</dd></div>
            <div><dt>Items</dt><dd>{money(order.subtotalPaise)}</dd></div>
            <div><dt>GST</dt><dd>{money(order.taxPaise)}</dd></div>
            <div><dt>{order.paymentMethod === "COD" ? "Delivery & COD fee" : "Delivery"}</dt><dd>{codFee ? money(codFee) : <em>Free</em>}</dd></div>
            {order.discountPaise > 0 && <div><dt>Discount</dt><dd>−{money(order.discountPaise)}</dd></div>}
            <div className="coTotal"><dt>Total</dt><dd>{money(order.totalPaise)}</dd></div>
          </dl>
          <PayNow order={order} settings={settings} onPaid={() => { setNotice("Payment received. Thank you!"); load(); }} />
          {order.payments?.filter((p) => p.method === "RAZORPAY").map((p) => (
            <p key={p.id} className="coNote">Online payment {money(p.amountPaise)} · {p.status.toLowerCase()} · {date(p.createdAt, true)}</p>
          ))}
          {order.refunds?.map((r) => <p key={r.id} className="acRefund">{refundLabel(r.status)}: {money(r.amountPaise)} <small>({date(r.createdAt)})</small></p>)}

          <h2 className="acSub">Delivery address</h2>
          <p className="acAddress">
            <strong>{address.name}</strong><br />{address.line1}{address.line2 ? ", " + address.line2 : ""}<br />
            {address.city}, {address.state} {address.postalCode}<br /><small>{address.phone}</small>
          </p>

          <div className="acActions">
            {order.invoice && <Link className="coLink" href={`/account/orders/${order.id}/invoice`}>View invoice</Link>}
            {CANCELLABLE.includes(order.status) && <button type="button" className="coLink acCancel" disabled={busy} onClick={cancel}>{busy ? "Cancelling…" : "Cancel order"}</button>}
            <button type="button" className="coLink" onClick={() => open("Enquiry", `I need help with order ${order.orderNumber}.`)}>Need help?</button>
          </div>
        </aside>
      </div>
    </main>
  );
}

/* ---------------- Invoice ---------------- */
export function InvoiceView({ id }) {
  const { gate, user, call } = useAccount();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    Promise.all([call(`orders/${id}`), call(`orders/${id}/invoice`)])
      .then(([order, invoice]) => setData({ order, invoice }))
      .catch((e) => setError(e.message || "The invoice is not ready yet."));
  }, [user, id]);
  if (gate) return gate;
  if (error) return <main className="checkout"><p className="coError">{error}</p><Link className="coLink" href={`/account/orders/${id}`}>← Back to the order</Link></main>;
  if (!data) return <main className="checkout"><p className="coNote">Loading the invoice…</p></main>;
  const { order, invoice } = data;
  const seller = invoice.sellerSnapshot || {};
  const buyer = invoice.addressSnapshot || {};
  // Same-state sale: GST is split into CGST + SGST; otherwise it is IGST.
  const stateKey = (v) => String(v || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, "");
  const sameState = !!seller.state && stateKey(seller.state) === stateKey(buyer.state);
  const cgst = Math.round(invoice.taxPaise / 2);
  return (
    <main className="invoice">
      <div className="invoiceBar">
        <Link className="coLink" href={`/account/orders/${id}`}>← Back to the order</Link>
        <button type="button" className="coPrimary" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <article className="invoicePaper">
        <header>
          <div>
            <h1>Tax invoice</h1>
            <p>Invoice no. <b>{invoice.invoiceNumber}</b><br />Date {date(invoice.createdAt)}<br />Order {order.orderNumber}</p>
          </div>
          <div className="invoiceSeller">
            <b>{seller.legalName || seller.name}</b>
            {seller.address && <span>{seller.address}</span>}
            {seller.state && <span>State: {seller.state}</span>}
            {seller.gstin && <span>GSTIN: <b>{seller.gstin}</b></span>}
            {seller.phone && <span>{seller.phone}</span>}
            {seller.email && <span>{seller.email}</span>}
          </div>
        </header>
        <section className="invoiceTo">
          <small>Bill and ship to</small>
          <p><b>{buyer.name}</b><br />{buyer.line1}{buyer.line2 ? ", " + buyer.line2 : ""}<br />{buyer.city}, {buyer.state} {buyer.postalCode}<br />{buyer.phone}</p>
          <small>Place of supply: {buyer.state || "—"}</small>
        </section>
        <table>
          <thead><tr><th>Item</th><th>HSN</th><th>Qty</th><th>Rate</th><th>GST</th><th>Amount</th></tr></thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.nameSnapshot}<small>{[item.skuSnapshot, item.sizeSnapshot, item.colourSnapshot].filter(Boolean).join(" · ")}</small></td>
                <td>{item.variant?.product?.hsn || "—"}</td><td>{item.quantity}</td><td>{money(item.pricePaise)}</td><td>{money(item.taxPaise * item.quantity)}</td><td>{money(item.pricePaise * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="invoiceTotals">
          <div><dt>Subtotal</dt><dd>{money(invoice.subtotalPaise)}</dd></div>
          {sameState ? <>
            <div><dt>CGST</dt><dd>{money(cgst)}</dd></div>
            <div><dt>SGST</dt><dd>{money(invoice.taxPaise - cgst)}</dd></div>
          </> : <div><dt>IGST</dt><dd>{money(invoice.taxPaise)}</dd></div>}
          <div><dt>Delivery and charges</dt><dd>{money(invoice.shippingPaise)}</dd></div>
          <div className="coTotal"><dt>Total</dt><dd>{money(invoice.totalPaise)}</dd></div>
        </dl>
        <p className="invoiceFoot">This is a computer-generated invoice and needs no signature.<br />Payment: {order.paymentMethod === "RAZORPAY" ? "Online (Razorpay)" : "Cash on delivery"} · {paymentLabel(order)[0]}</p>
      </article>
    </main>
  );
}
