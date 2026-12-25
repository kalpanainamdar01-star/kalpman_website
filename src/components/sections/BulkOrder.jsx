"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useShop } from "@/lib/shop-context";
import Img from "@/components/ui/ProductImage";
import { site } from "@/data/site";
import { nameError, phoneError, toPhone } from "@/lib/validation";

const ALL = "all";
const MAX_QTY = 9999;
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** One quantity box per size/colour of a product ("Free size" when the product has no sizes). */
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "XXXL", "4XL", "5XL"];
const sizeRank = (size) => { const i = SIZE_ORDER.indexOf(String(size || "").toUpperCase()); return i < 0 ? 99 : i; };
const optionsOf = (product) => {
  const list = [...product.variants]
    .sort((a, b) => sizeRank(a.size) - sizeRank(b.size) || String(a.colour || "").localeCompare(String(b.colour || "")))
    .map((v) => ({ id: v.id, label: [v.size, v.colour].filter(Boolean).join(" · ") || "Free size" }));
  return list.length ? list : [{ id: product.id, label: "Free size" }];
};

/** The order as plain text, for the enquiry inbox and WhatsApp. */
function orderText(lines, details) {
  const total = lines.reduce((sum, l) => sum + l.items.reduce((s, i) => s + i.qty, 0), 0);
  return [
    "BULK ORDER REQUEST",
    `Shop / business: ${details.shop.trim() || "-"}`,
    `City: ${details.city.trim()}`,
    ...(details.gstin ? [`GSTIN: ${details.gstin}`] : []),
    "",
    ...lines.map(({ product, items }) =>
      `${product.designNo || product.slug} | ${product.title}: ${items.map((i) => `${i.label} x ${i.qty}`).join(", ")}`),
    "",
    `Total: ${lines.length} designs, ${total} pieces`,
    ...(details.notes.trim() ? [`Notes: ${details.notes.trim()}`] : []),
  ].join("\n");
}

/**
 * /bulk-order: shop owners pick many designs at once, enter a quantity per size, add their details and send.
 * The list arrives in Admin › Enquiries (and can also be sent on WhatsApp); prices are quoted by the shop.
 */
export default function BulkOrder() {
  const { products = [], topCategories = [], scope = (s) => [s] } = useShop() || {};
  const [category, setCategory] = useState(ALL);
  const [search, setSearch] = useState("");
  const [qty, setQty] = useState({}); // { [productId]: { [optionId]: number } }
  const [details, setDetails] = useState({ name: "", phone: "", shop: "", city: "", gstin: "", notes: "" });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, error: "", sentText: "" });

  const shown = useMemo(() => {
    const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((p) => (category === ALL || scope(category).includes(p.categorySlug))
      && words.every((w) => `${p.title} ${p.designNo} ${p.category}`.toLowerCase().includes(w)));
  }, [products, category, search, scope]);

  const lines = products
    .map((product) => ({ product, items: optionsOf(product).map((o) => ({ ...o, qty: qty[product.id]?.[o.id] || 0 })).filter((i) => i.qty > 0) }))
    .filter((l) => l.items.length);
  const pieces = lines.reduce((sum, l) => sum + l.items.reduce((s, i) => s + i.qty, 0), 0);

  const clamp = (value) => Math.max(0, Math.min(MAX_QTY, Math.floor(Number(value) || 0)));
  const setOne = (productId, optionId, value) =>
    setQty((q) => ({ ...q, [productId]: { ...q[productId], [optionId]: clamp(value) } }));
  // Reads the latest count, so quick repeated taps on + or − all count.
  const step = (productId, optionId, by) =>
    setQty((q) => ({ ...q, [productId]: { ...q[productId], [optionId]: clamp((q[productId]?.[optionId] || 0) + by) } }));
  const clearAll = () => setQty({});

  function validate() {
    const found = {};
    if (nameError(details.name)) found.name = nameError(details.name);
    if (phoneError(toPhone(details.phone))) found.phone = phoneError(toPhone(details.phone));
    if (!details.city.trim()) found.city = "Enter your city.";
    if (details.gstin.trim() && !GSTIN.test(details.gstin.trim().toUpperCase())) found.gstin = "A GSTIN has 15 characters, like 01ABCDE1234F1Z5.";
    if (!lines.length) found.list = "Add a quantity for at least one design.";
    setErrors(found);
    return !Object.keys(found).length;
  }

  async function send(event) {
    event.preventDefault();
    if (!validate()) return;
    const text = orderText(lines, { ...details, gstin: details.gstin.trim().toUpperCase() });
    if (text.length > 4900) return setState({ busy: false, error: "The list is too long for one request. Send it in two parts, or use WhatsApp.", sentText: "" });
    setState({ busy: true, error: "", sentText: "" });
    try {
      const response = await fetch("/api/shop", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "Enquiry", name: details.name.trim(), phone: toPhone(details.phone), message: text }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Please try again.");
      setState({ busy: false, error: "", sentText: text });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setState({ busy: false, error: e.message || "Connection failed. Please try again.", sentText: "" });
    }
  }

  const whatsappHref = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

  if (state.sentText) return (
    <section className="bulkDone" aria-live="polite">
      <span className="bulkTick" aria-hidden="true">✓</span>
      <h2>Your bulk order request is sent</h2>
      <p>Thank you, {details.name.trim().split(" ")[0]}. We will call or WhatsApp you on {toPhone(details.phone)} with wholesale prices and delivery time, usually within one working day.</p>
      <pre className="bulkSummary">{state.sentText}</pre>
      <div className="bulkDoneActions">
        <a className="coPrimary bulkWa" href={whatsappHref(state.sentText)} target="_blank" rel="noopener noreferrer">Also send on WhatsApp</a>
        <button type="button" className="coSecondary" onClick={() => { clearAll(); setState({ busy: false, error: "", sentText: "" }); }}>Start a new list</button>
        <Link className="coLink" href="/collections">Back to shopping</Link>
      </div>
    </section>
  );

  return (
    <form className="bulk" onSubmit={send} noValidate>
      <ol className="bulkSteps" aria-label="How it works">
        <li><b>1</b><span>Choose designs</span></li>
        <li><b>2</b><span>Enter quantity per size</span></li>
        <li><b>3</b><span>Send, and get wholesale prices</span></li>
      </ol>

      <div className="bulkLayout">
        <section className="bulkCatalog" aria-labelledby="bulk-designs">
          <div className="bulkTools">
            <h2 id="bulk-designs">Designs <small>{shown.length}</small></h2>
            <input className="bulkSearch" type="search" placeholder="Search name or design no." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search designs" />
          </div>
          <div className="bulkTabs" role="tablist" aria-label="Category">
            {[{ slug: ALL, name: "All" }, ...topCategories].map((c) => (
              <button key={c.slug} type="button" role="tab" aria-selected={category === c.slug} onClick={() => setCategory(c.slug)}>{c.name}</button>
            ))}
          </div>
          {errors.list && <p className="coError" role="alert">{errors.list}</p>}
          {!shown.length && <p className="coNote">No designs match. Try another word or category.</p>}
          <ul className="bulkList">
            {shown.map((p) => {
              const options = optionsOf(p);
              const total = options.reduce((s, o) => s + (qty[p.id]?.[o.id] || 0), 0);
              return (
                <li key={p.id} className={"bulkRow" + (total ? " picked" : "")}>
                  <Link className="bulkPhoto" href={p.href} target="_blank" aria-label={`${p.title} (opens in a new tab)`}>
                    <Img src={p.img} alt={p.alt} fill sizes="96px" />
                  </Link>
                  <div className="bulkInfo">
                    <small>{p.designNo || p.category}</small>
                    <b>{p.title}</b>
                    <span>{p.category}{p.price ? ` · Retail ${p.price}` : ""}</span>
                  </div>
                  <div className="bulkQty">
                    {options.map((o) => (
                      <label key={o.id} className="bulkCell">
                        <span>{o.label}</span>
                        <span className="bulkStepper">
                          <button type="button" aria-label={`Fewer ${o.label}`} onClick={() => step(p.id, o.id, -1)}>−</button>
                          <input inputMode="numeric" value={qty[p.id]?.[o.id] || ""} placeholder="0" aria-label={`${p.title}, ${o.label}, quantity`}
                            onChange={(e) => setOne(p.id, o.id, e.target.value.replace(/\D/g, ""))} />
                          <button type="button" aria-label={`More ${o.label}`} onClick={() => step(p.id, o.id, 1)}>+</button>
                        </span>
                      </label>
                    ))}
                  </div>
                  {total > 0 && <span className="bulkCount">{total} pcs</span>}
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="bulkCart" aria-labelledby="bulk-summary">
          <h2 id="bulk-summary">Your list</h2>
          <p className="bulkTotals"><b>{lines.length}</b> designs · <b>{pieces}</b> pieces</p>
          {lines.length > 0 ? (
            <ul className="bulkPicked">
              {lines.map(({ product, items }) => (
                <li key={product.id}>
                  <span><b>{product.designNo || product.title}</b> {product.designNo ? product.title : ""}</span>
                  <small>{items.map((i) => `${i.label} × ${i.qty}`).join(", ")}</small>
                  <button type="button" aria-label={`Remove ${product.title}`} onClick={() => setQty((q) => ({ ...q, [product.id]: {} }))}>×</button>
                </li>
              ))}
            </ul>
          ) : <p className="coNote">Your designs and quantities appear here.</p>}
          {lines.length > 0 && <button type="button" className="coLink bulkClear" onClick={clearAll}>Clear list</button>}

          <h3>Your details</h3>
          {[
            ["name", "Your name", { autoComplete: "name", maxLength: 60 }],
            ["phone", "Mobile number", { inputMode: "numeric", autoComplete: "tel-national", maxLength: 10 }],
            ["shop", "Shop or business name (optional)", { maxLength: 80 }],
            ["city", "City", { autoComplete: "address-level2", maxLength: 60 }],
            ["gstin", "GSTIN (optional)", { maxLength: 15, style: { textTransform: "uppercase" } }],
          ].map(([key, label, props]) => (
            <label key={key} className={"acField" + (errors[key] ? " bad" : "")}>{label}
              <input value={details[key]} {...props}
                onChange={(e) => setDetails({ ...details, [key]: key === "phone" ? e.target.value.replace(/\D/g, "") : e.target.value })} />
              {errors[key] && <small role="alert">{errors[key]}</small>}
            </label>
          ))}
          <label className="acField">Notes (optional)
            <textarea rows={3} maxLength={400} placeholder="Colours, delivery date, packing…" value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} />
          </label>
          {state.error && <p className="coError" role="alert">{state.error}</p>}
          <button className="coPrimary bulkSend" disabled={state.busy}>{state.busy ? "Sending…" : `Send bulk order request${pieces ? ` (${pieces} pcs)` : ""}`}</button>
          <p className="bulkNote">No payment now. We confirm prices, stock and delivery with you first.</p>
        </aside>
      </div>
    </form>
  );
}
