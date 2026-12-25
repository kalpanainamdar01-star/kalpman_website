"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Img from "@/components/ui/ProductImage";
import { useShop } from "@/lib/shop-context";
import { EASE, gsap, motionOK, useGSAP } from "@/lib/motion";
import { payOrder, PAY_WINDOW_MINUTES } from "@/lib/razorpay";
import { toast } from "@/lib/toast";
import { lookupPin, matchState } from "@/lib/pincode";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });
const money = (paise) => rupees.format((paise || 0) / 100);
const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
  "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

/** Saved addresses to choose from, or a form for a new one. */
function AddressStep({ addresses, selected, onSelect, onSaved, call, user }) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const showForm = adding || !addresses.length;
  const [pinNote, setPinNote] = useState(null);

  /** Typing a 6-digit PIN code fills in the city and state (the shopper can still change them). */
  async function fillFromPin(event) {
    const input = event.currentTarget;
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
    if (input.value.length < 6) return setPinNote(null);
    const pin = input.value;
    const found = await lookupPin(pin);
    if (input.value !== pin) return;
    if (found.error) return setPinNote({ error: found.error });
    const form = input.form;
    form.elements.city.value = found.city;
    const state = matchState(found.state, STATES);
    if (state) form.elements.state.value = state;
    setPinNote(found);
  }

  async function save(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      const address = await call("addresses", "POST", { ...form, line2: form.line2 || undefined, country: "India", isDefault: !addresses.length || form.isDefault === "on" });
      onSaved(address);
      setAdding(false);
    } catch (e) { setError(e.message || "Please check the address and try again."); }
    finally { setSaving(false); }
  }

  return (
    <section className="coStep">
      <h2><span>2</span>Delivery address</h2>
      {!showForm && (
        <div className="coAddresses" role="radiogroup" aria-label="Delivery address">
          {addresses.map((a) => (
            <label key={a.id} className={"coAddress" + (selected === a.id ? " on" : "")}>
              <input type="radio" name="address" checked={selected === a.id} onChange={() => onSelect(a.id)} />
              <span>
                <strong>{a.name}</strong>{a.isDefault && <em>Default</em>}<br />
                {a.line1}{a.line2 ? ", " + a.line2 : ""}<br />
                {a.city}, {a.state} {a.postalCode}<br />
                <small>{a.phone}</small>
              </span>
            </label>
          ))}
          <button type="button" className="coLink" onClick={() => setAdding(true)}>+ Add a new address</button>
        </div>
      )}
      {showForm && (
        <form className="coForm" onSubmit={save}>
          <label>Full name<input required name="name" maxLength={120} autoComplete="name" defaultValue={user?.name || ""} /></label>
          <label>Mobile number<input required name="phone" type="tel" maxLength={20} autoComplete="tel" defaultValue={user?.phone || ""} /></label>
          <label className="wide">House / flat, building, street<input required name="line1" maxLength={300} autoComplete="address-line1" /></label>
          <label className="wide">Area, landmark (optional)<input name="line2" maxLength={300} autoComplete="address-line2" /></label>
          <label>PIN code<input required name="postalCode" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} title="6-digit PIN code" autoComplete="postal-code"
            onChange={fillFromPin} />
            {pinNote && <small className={"pinNote" + (pinNote.error ? " bad" : "")}>{pinNote.error || `📍 ${pinNote.city}, ${pinNote.state}`}</small>}
          </label>
          <label>City<input required name="city" maxLength={120} autoComplete="address-level2" /></label>
          <label>State
            <select required name="state" defaultValue="" autoComplete="address-level1">
              <option value="" disabled>Select state</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          {addresses.length > 0 && <label className="coCheck"><input type="checkbox" name="isDefault" /> Make this my default address</label>}
          {error && <p role="alert" className="coError wide">{error}</p>}
          <div className="coFormActions wide">
            <button className="coPrimary" disabled={saving}>{saving ? "Saving…" : "Save and deliver here"}</button>
            {addresses.length > 0 && <button type="button" className="coLink" onClick={() => setAdding(false)}>Cancel</button>}
          </div>
        </form>
      )}
    </section>
  );
}

/**
 * Checkout: the cart, a delivery address, cash on delivery or online payment, the price summary
 * worked out by the store, then the order. Prices, stock and fees are always checked by the backend.
 */
export default function Checkout({ settings }) {
  const { user, sessionReady, cart, setCart, call, open, removeFromCart, pending, loadSession } = useShop();
  const [addresses, setAddresses] = useState(null);
  const [addressId, setAddressId] = useState("");
  // Online payment (Razorpay) is listed first; it is shown whenever it is switched on in the store settings.
  const methods = [
    settings.onlinePaymentEnabled && { id: "RAZORPAY", title: "Pay online", text: "Pay safely with UPI, debit or credit card, net banking or wallet", options: ["UPI", "Cards", "Net banking", "Wallets"] },
    settings.codEnabled && { id: "COD", title: "Cash on delivery", text: settings.codFee ? `Pay when your order arrives (+${rupees.format(settings.codFee)} handling fee)` : "Pay when your order arrives" },
  ].filter(Boolean);
  const [method, setMethod] = useState(methods[0]?.id || "");
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(null);
  const [unpaid, setUnpaid] = useState(null); // an online order whose payment was not finished
  const attempt = useRef("");
  const root = useRef(null);

  const lines = cart.items;
  const buyable = lines.filter((l) => l.isAvailable);

  useGSAP(() => {
    if (!motionOK()) return;
    gsap.fromTo(".coStep, .coSummary", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: EASE, clearProps: "opacity,visibility,transform" });
  }, { scope: root, dependencies: [!!user, !!placed] });

  // Saved addresses, once we know who is shopping.
  useEffect(() => {
    if (!user) return;
    call("addresses").then((list) => {
      setAddresses(list || []);
      setAddressId((current) => current || (list || []).find((a) => a.isDefault)?.id || list?.[0]?.id || "");
    }).catch(() => setAddresses([]));
  }, [user]);

  // The store works out tax, delivery and fees for this cart, address and payment method.
  const cartKey = buyable.map((l) => l.id + ":" + l.quantity).join(",");
  useEffect(() => {
    if (!user || !addressId || !method || !buyable.length) { setSummary(null); return; }
    let live = true;
    setSummaryError("");
    call("checkout/summary", "POST", { addressId, paymentMethod: method })
      .then((data) => { if (live) setSummary(data); })
      .catch((e) => { if (live) { setSummary(null); setSummaryError(e.message || "We could not price your order."); } });
    return () => { live = false; };
  }, [user, addressId, method, cartKey]);

  async function changeQuantity(line, quantity) {
    if (quantity < 1) return removeFromCart(line);
    try { setCart(await call("cart/items/" + line.id, "PATCH", { quantity })); }
    catch (e) { setError(e.message || "That quantity is not available."); }
  }

  const pay = (order) => payOrder({ order, call, user, storeName: settings.name || "Kalpaman Fashion" });

  async function placeOrder() {
    if (placing || !summary) return;
    // Until the Razorpay keys are added to the backend, no order is created that could not be paid.
    if (method === "RAZORPAY" && !settings.onlinePaymentReady) {
      toast("Online payment will start soon. Please try again in a little while.", "info");
      return;
    }
    setPlacing(true);
    setError("");
    attempt.current ||= (crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9_-]/g, "");
    try {
      const response = await fetch("/api/shop/checkout/order", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current },
        body: JSON.stringify({ addressId, paymentMethod: method }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { open("Login"); throw new Error(""); }
      if (!response.ok) throw new Error(data.error || "Your order could not be placed. Please try again.");
      const order = data.data;
      attempt.current = "";
      setCart({ items: [], itemCount: 0, subtotalPaise: 0 });
      if (method === "RAZORPAY") {
        setUnpaid(order);
        await pay(order);
        setUnpaid(null);
      }
      setPlaced({ ...order, paid: method === "RAZORPAY" });
      window.scrollTo({ top: 0 });
    } catch (e) {
      if (e.message) setError(e.message);
    } finally {
      setPlacing(false);
      loadSession();
    }
  }

  async function retryPayment() {
    setPlacing(true);
    setError("");
    try {
      await pay(unpaid);
      setPlaced({ ...unpaid, paid: true });
      setUnpaid(null);
    } catch (e) { setError(e.message); }
    finally { setPlacing(false); }
  }

  if (placed) {
    return (
      <main className="checkout coDone" ref={root}>
        <div className="coStep">
          <span className="coTick" aria-hidden="true">✓</span>
          <h1>Thank you, your order is placed</h1>
          <p>Order number <strong>{placed.orderNumber}</strong></p>
          <p>{placed.paid ? `Payment of ${money(placed.totalPaise)} received.` : `Please keep ${money(placed.totalPaise)} ready to pay when it arrives.`} We will let you know when it ships.</p>
          <div className="coFormActions">
            <Link className="coPrimary" href={`/account/orders/${placed.id}`}>View order</Link>
            <Link className="coLink" href="/collections">Continue shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  if (!sessionReady) return <main className="checkout"><p className="coNote">Loading your bag…</p></main>;

  if (!user) {
    return (
      <main className="checkout coDone" ref={root}>
        <div className="coStep">
          <h1>Log in to check out</h1>
          <p>Your bag, addresses and orders are kept in your account.</p>
          <button type="button" className="coPrimary" onClick={() => open("Login")}>Log in or create an account</button>
        </div>
      </main>
    );
  }

  if (!lines.length && !unpaid) {
    return (
      <main className="checkout coDone" ref={root}>
        <div className="coStep">
          <h1>Your bag is empty</h1>
          <p>Add a style you love, or use “Buy now” on any product.</p>
          <Link className="coPrimary" href="/collections">Shop all styles</Link>
        </div>
      </main>
    );
  }

  const belowMinimum = settings.minOrder > 0 && cart.subtotalPaise / 100 < settings.minOrder;
  const canPlace = !!summary && !placing && !belowMinimum && methods.length > 0;

  return (
    <main className="checkout" ref={root}>
      <h1 className="coTitle">Checkout</h1>
      <div className="coGrid">
        <div className="coSteps">
          {unpaid && (
            <section className="coStep coPending">
              <h2>Payment pending</h2>
              <p>Order <strong>{unpaid.orderNumber}</strong> is saved and waiting for payment of {money(unpaid.totalPaise)}.
                Please pay within {PAY_WINDOW_MINUTES} minutes; after that the order is cancelled and the items go back on sale.</p>
              {error && <p role="alert" className="coError">{error}</p>}
              <div className="coFormActions">
                <button type="button" className="coPrimary" disabled={placing} onClick={retryPayment}>{placing ? "Opening payment…" : "Pay now"}</button>
                <Link className="coLink" href={`/account/orders/${unpaid.id}`}>View order</Link>
              </div>
            </section>
          )}
          {!unpaid && <>
            <section className="coStep">
              <h2><span>1</span>Your bag <small>{buyable.length} {buyable.length === 1 ? "item" : "items"}</small></h2>
              <ul className="coLines">
                {lines.map((line) => (
                  <li key={line.id} className={line.isAvailable ? "" : "off"}>
                    <Img src={line.product.image?.url || "/images/kalpaman-logo.png"} alt="" width={72} height={90} />
                    <div>
                      <strong>{line.product.name}</strong>
                      <small>{[line.size, line.colour].filter(Boolean).join(" · ") || "One size"}{!line.isAvailable && " · No longer available"}</small>
                      {line.isAvailable && <div className="coQty" aria-label={"Quantity of " + line.product.name}>
                        <button type="button" aria-label="One less" disabled={!!pending} onClick={() => changeQuantity(line, line.quantity - 1)}>−</button>
                        <span>{line.quantity}</span>
                        <button type="button" aria-label="One more" disabled={!!pending || line.quantity >= line.available} onClick={() => changeQuantity(line, line.quantity + 1)}>+</button>
                      </div>}
                    </div>
                    <div className="coLineEnd">
                      <b>{money(line.unitPricePaise * line.quantity)}</b>
                      {line.mrpPaise > line.unitPricePaise && <s>{money(line.mrpPaise * line.quantity)}</s>}
                      <button type="button" className="coLink" onClick={() => removeFromCart(line)}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {addresses === null ? <section className="coStep"><h2><span>2</span>Delivery address</h2><p className="coNote">Loading your addresses…</p></section>
              : <AddressStep addresses={addresses} selected={addressId} onSelect={setAddressId} call={call} user={user}
                  onSaved={(address) => { setAddresses((list) => [address, ...(list || [])]); setAddressId(address.id); }} />}

            <section className="coStep">
              <h2><span>3</span>Payment</h2>
              {!methods.length && <p className="coError">Ordering online is paused right now. Please contact us to order.</p>}
              <div className="coMethods" role="radiogroup" aria-label="Payment method">
                {methods.map((m) => (
                  <label key={m.id} className={"coMethod" + (method === m.id ? " on" : "")}>
                    <input type="radio" name="method" checked={method === m.id} onChange={() => setMethod(m.id)} />
                    <span>
                      <strong>{m.title}</strong><small>{m.text}</small>
                      {m.options && <em className="coPayChips">{m.options.map((o) => <i key={o}>{o}</i>)}</em>}
                      {m.options && <em className="coSecure"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>100% secure payment by Razorpay</em>}
                    </span>
                  </label>
                ))}
              </div>
            </section>
          </>}
        </div>

        {!unpaid && (
          <aside className="coSummary" aria-label="Order summary">
            <h2>Order summary</h2>
            <dl>
              <div><dt>Items ({cart.itemCount})</dt><dd>{money(summary?.subtotalPaise ?? cart.subtotalPaise)}</dd></div>
              {summary && <>
                <div><dt>GST</dt><dd>{money(summary.taxPaise)}</dd></div>
                <div><dt>Delivery</dt><dd>{summary.shippingPaise ? money(summary.shippingPaise) : <em>Free</em>}</dd></div>
                {summary.codFeePaise > 0 && <div><dt>Cash on delivery fee</dt><dd>{money(summary.codFeePaise)}</dd></div>}
                <div className="coTotal"><dt>Total</dt><dd>{money(summary.totalPaise)}</dd></div>
              </>}
            </dl>
            {!summary && !summaryError && <p className="coNote">{addressId ? "Working out delivery and taxes…" : "Add a delivery address to see the total."}</p>}
            {summaryError && <p role="alert" className="coError">{summaryError}</p>}
            {belowMinimum && <p className="coError">The minimum order value is {rupees.format(settings.minOrder)}.</p>}
            {settings.freeShippingAbove > 0 && summary?.shippingPaise > 0 && (
              <p className="coNote">Add {rupees.format(settings.freeShippingAbove - summary.subtotalPaise / 100)} more for free delivery.</p>
            )}
            {error && <p role="alert" className="coError">{error}</p>}
            <button type="button" className="coPrimary coPlace" disabled={!canPlace} onClick={placeOrder}>
              {placing ? "Placing your order…" : method === "RAZORPAY" ? `Pay ${summary ? money(summary.totalPaise) : ""}` : "Place order"}
            </button>
            <p className="coSafe">🔒 Prices, stock and delivery are confirmed by our store when you place the order.</p>
          </aside>
        )}
      </div>
    </main>
  );
}
