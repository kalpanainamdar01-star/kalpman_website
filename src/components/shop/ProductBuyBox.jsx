"use client";
import { useEffect, useRef, useState } from "react";
import { useShop } from "@/lib/shop-context";
import { swatch } from "@/lib/colours";
import { Heart, PriceRow } from "@/components/shop/ProductCard";
import { sizeGuide } from "@/data/sizeGuide";
import { lookupPin } from "@/lib/pincode";

/** "Size guide" link and its pop-up: the backend chart for this product when there is one, otherwise the standard guide. */
function SizeGuide({ chart }) {
  const dialog = useRef(null);
  const table = chart || sizeGuide;
  return <>
    <button type="button" className="pdGuideBtn" onClick={() => dialog.current?.showModal()}>Size guide</button>
    <dialog ref={dialog} className="pdGuide" aria-labelledby="size-guide-title" onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div className="pdGuideHead">
        <h2 id="size-guide-title">Size guide</h2>
        <button type="button" aria-label="Close size guide" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <p className="pdGuideNote">{chart ? "Measurements" : "Body measurements"} in {table.unit}.</p>
      <div className="pdGuideTable">
        <table>
          <thead><tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((v, j) => j === 0 ? <th key={j} scope="row">{v}</th> : <td key={j}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {!chart && <ul className="pdGuideTips">{sizeGuide.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
    </dialog>
  </>;
}

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const ICONS = {
  truck: "M3 6h11v9H3zM14 9h4l3 3v3h-7M6.5 18.5a1.5 1.5 0 1 0 0-.01M17.5 18.5a1.5 1.5 0 1 0 0-.01",
  cash: "M3 7h18v10H3zM12 12m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M6 10v4M18 10v4",
  return: "M4 10h11a5 5 0 0 1 0 10H9M4 10l4-4M4 10l4 4",
  shield: "M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6zM9 12l2 2 4-4",
  share: "M18 8a3 3 0 1 0 0-.01M6 15a3 3 0 1 0 0-.01M18 22a3 3 0 1 0 0-.01M8.6 13.5l6.8-4M8.6 16.5l6.8 4",
};
const Icon = ({ name }) => <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>;

/** Delivery, cash on delivery and returns, from the store settings and the product. */
function perks(settings, product) {
  const list = [];
  if (settings.freeShippingAbove > 0) list.push(["truck", `Free delivery above ${rupees.format(settings.freeShippingAbove)}`,
    settings.shippingFee > 0 ? `${rupees.format(settings.shippingFee)} delivery on smaller orders` : "Delivered to your door"]);
  else list.push(["truck", settings.shippingFee > 0 ? `Delivery ${rupees.format(settings.shippingFee)}` : "Free delivery", "Delivered to your door"]);
  if (settings.codEnabled) list.push(["cash", "Cash on delivery", settings.codFee > 0 ? `${rupees.format(settings.codFee)} handling fee` : "Pay when it arrives"]);
  list.push(product.returnEligible
    ? ["return", settings.returnWindowDays > 0 ? `${settings.returnWindowDays}-day easy returns` : "Easy returns", "On unused styles with tags"]
    : ["return", "Not returnable", "Final sale on this style"]);
  list.push(["shield", "Secure checkout", "Your details stay private"]);
  return list;
}

/**
 * "Check delivery": the shopper types a PIN code and sees the city it belongs to, the usual delivery time
 * and whether cash on delivery is offered. The PIN code is remembered for the next product.
 */
function DeliveryCheck({ settings }) {
  const [pin, setPin] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("kalpamanPin");
    if (saved && /^[1-9]\d{5}$/.test(saved)) { setPin(saved); check(saved); }
  }, []);

  async function check(value = pin) {
    if (!/^[1-9]\d{5}$/.test(value)) return setResult({ error: "Enter a valid 6-digit PIN code." });
    setBusy(true);
    const found = await lookupPin(value);
    setBusy(false);
    setResult(found);
    if (!found.error) localStorage.setItem("kalpamanPin", value);
  }

  return (
    <div className="pdDelivery">
      <p className="pdDeliveryTitle">Check delivery</p>
      <form className="pdPin" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <input value={pin} inputMode="numeric" maxLength={6} placeholder="Enter PIN code" aria-label="PIN code" autoComplete="postal-code"
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setResult(null); }} />
        <button disabled={busy}>{busy ? "Checking…" : "Check"}</button>
      </form>
      {result && (result.error
        ? <p className="pdPinResult bad" role="alert">{result.error}</p>
        : <div className="pdPinResult" role="status">
            <p><b>Delivery to {result.city}, {result.state}</b></p>
            <p>Usually delivered in 3–7 working days after dispatch.</p>
            {settings.codEnabled && <p>Cash on delivery available.</p>}
          </div>)}
    </div>
  );
}

/** Product page: name, rating, price for the chosen size, colours, sizes, add to cart, buy now, delivery and details. */
export default function ProductBuyBox({ product, settings, rating, sizeChart }) {
  const { user, wishlistEntry, cartEntry, toggleWishlist, addToCart, buyNow, pending, open } = useShop();
  const variants = product.variants || [];
  const colours = product.colours || [];
  const [colour, setColour] = useState(colours[0] || "");
  const forColour = colour ? variants.filter((v) => v.colour === colour) : variants;
  const choices = forColour.length ? forColour : variants;
  const [variantId, setVariantId] = useState("");
  const [copied, setCopied] = useState(false);
  const variant = choices.find((v) => v.id === variantId) || choices.find((v) => v.inStock) || choices[0];
  const liked = !!wishlistEntry(product.id);
  const inCart = !!cartEntry(product.id);
  const enquire = () => open("Enquiry", "Please share pricing and sizes for " + product.title);
  const details = Object.entries(product.details || {}).filter(([, v]) => v);

  async function share() {
    const url = window.location.href;
    if (navigator.share) { navigator.share({ title: product.title, url }).catch(() => {}); return; }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { window.open(`https://wa.me/?text=${encodeURIComponent(product.title + " " + url)}`, "_blank", "noopener"); }
  }

  return (
    <div className="pdBuy">
      <p className="pdCat">{product.category}{product.designNo && <span>Design no. {product.designNo}</span>}</p>
      <h1 className="pdTitle">{product.title}</h1>
      {rating.count > 0 && (
        <a className="pdRating" href="#reviews"><b>{rating.average.toFixed(1)} ★</b><span>{rating.count} {rating.count === 1 ? "rating" : "ratings"}</span></a>
      )}

      <div className="pdPrice">
        {variant?.price ? (
          <p className="pPrice detailPrice">
            <strong>{rupees.format(variant.price)}</strong>
            {variant.compareAtPrice > variant.price && <><s>MRP {rupees.format(variant.compareAtPrice)}</s><em>{Math.round((1 - variant.price / variant.compareAtPrice) * 100)}% OFF</em></>}
          </p>
        ) : <PriceRow item={product} className="pPrice detailPrice" />}
        {variant?.compareAtPrice > variant?.price && <small>You save {rupees.format(variant.compareAtPrice - variant.price)}</small>}
      </div>

      {colours.length > 0 && (
        <fieldset className="pdOption">
          <legend>Colour: <b>{colour}</b></legend>
          <div className="qvSwatches">
            {colours.map((c) => <button type="button" key={c} title={c} aria-label={c} aria-pressed={c === colour} style={{ background: swatch(c) }}
              onClick={() => { setColour(c); setVariantId(""); }} />)}
          </div>
        </fieldset>
      )}
      {choices.length > 0 && (
        <fieldset className="pdOption">
          <legend>Size{variant?.size && <>: <b>{variant.size}</b></>}</legend>
          {/* Free-size styles (sarees, dupattas) need no guide. */}
          {choices.some((v) => v.size && !/free|one size/i.test(v.size)) && <SizeGuide chart={sizeChart} />}
          <div className="qvSizes">
            {choices.map((v) => <button type="button" key={v.id} aria-pressed={variant?.id === v.id} disabled={!v.inStock}
              onClick={() => setVariantId(v.id)}>{v.size || "One size"}</button>)}
          </div>
        </fieldset>
      )}
      {variant?.inStock && variant.onlyLeft > 0 && <p className="pdLow">Hurry, only {variant.onlyLeft} left</p>}
      {variants.length > 0 && !variants.some((v) => v.inStock) && <p className="pdLow">This style is sold out. Enquire and we will let you know when it is back.</p>}

      <div className="pdActions">
        <button type="button" className="pdHeart" aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={liked}
          disabled={pending === "wish:" + product.id} onClick={() => (variant ? (user ? toggleWishlist(product, variant.id) : open("Login")) : enquire())}><Heart filled={liked} /></button>
        {!variant ? <button type="button" className="pdCart" onClick={enquire}>Enquire now</button>
          : inCart ? <button type="button" className="pdCart" onClick={() => open("Cart")}>Go to cart →</button>
          : !variant.inStock ? <button type="button" className="pdCart" onClick={enquire}>Notify me</button>
          : <button type="button" className="pdCart" disabled={pending === "cart:" + variant.id} onClick={() => addToCart(variant.id)}>Add to cart</button>}
        {variant?.inStock && <button type="button" className="pdNow" disabled={pending === "cart:" + variant.id} onClick={() => buyNow(variant.id)}>Buy now</button>}
      </div>

      <DeliveryCheck settings={settings} />

      <ul className="pdPerks">
        {perks(settings, product).map(([icon, title, note]) => <li key={title}><Icon name={icon} /><span><b>{title}</b>{note}</span></li>)}
      </ul>

      <div className="pdLinks">
        <button type="button" onClick={enquire}>Ask about this style</button>
        <button type="button" onClick={share}><Icon name="share" />{copied ? "Link copied" : "Share"}</button>
      </div>

      {(product.description || details.length > 0) && (
        <section className="pdDetails" aria-labelledby="pd-details">
          <h2 id="pd-details">Product details</h2>
          {product.description && <p>{product.description}</p>}
          {details.length > 0 && <dl>{details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        </section>
      )}
    </div>
  );
}

