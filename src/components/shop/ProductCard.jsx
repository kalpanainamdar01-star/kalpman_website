"use client";
import Link from "next/link";
import Img from "@/components/ui/ProductImage";
import { useShop } from "@/lib/shop-context";
import { swatch } from "@/lib/colours";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const MAX_SWATCHES = 5;

export function Heart({ filled }) {
  return <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill={filled ? "currentColor" : "none"}><path d="M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z" /></svg>;
}
function Bag() {
  return <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M4 8h16l1 13H3L4 8ZM8 9V6a4 4 0 0 1 8 0v3" /></svg>;
}
function Eye() {
  return <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>;
}

/** Selling price, the struck-out "was" price and the saving, e.g. ₹2,499 ₹3,499 28% OFF. */
export function PriceRow({ item, className = "pPrice" }) {
  const { value, compareAt, discount } = item.pricing || {};
  if (!value) return <p className={className}><strong>{item.price}</strong></p>;
  const from = item.price.startsWith("From");
  return (
    <p className={className}>
      <strong>{from && <span>From </span>}{rupees.format(value)}</strong>
      {compareAt && <s aria-label={`was ${rupees.format(compareAt)}`}>{rupees.format(compareAt)}</s>}
      {discount > 0 && <em>{discount}% OFF</em>}
    </p>
  );
}

/**
 * One product in a grid or row: photo (zooms, and shows the second photo on hover), wishlist,
 * quick view, category, name, price with saving, colour swatches and a quick add to cart.
 * Styles with more than one size open the quick view so the shopper can pick a size first.
 */
export default function ProductCard({ item, priority, tag }) {
  const { wishlistEntry, cartEntry, toggleWishlist, addToCart, pending, open, openQuickView } = useShop();
  const variants = item.variants || [];
  const firstInStock = variants.find((v) => v.inStock) || variants[0];
  const liked = !!wishlistEntry(item.id);
  const inCart = !!cartEntry(item.id);
  const sizes = new Set(variants.map((v) => v.size || "")).size;
  const soldOut = variants.length > 0 && !variants.some((v) => v.inStock);
  const lowStock = variants.length > 0 && variants.every((v) => !v.inStock || v.onlyLeft) && variants.some((v) => v.onlyLeft);
  const label = tag || item.badge;
  const quick = (colour) => openQuickView(item, colour);

  let action;
  if (!variants.length) action = <button type="button" className="pAdd" onClick={() => open("Enquiry", "Please share pricing and sizes for " + item.title)}>Enquire now</button>;
  else if (inCart) action = <button type="button" className="pAdd" onClick={() => open("Cart")}><Bag />View cart</button>;
  else if (soldOut) action = <button type="button" className="pAdd" disabled>Sold out</button>;
  else if (sizes > 1 || item.colours.length > 1) action = <button type="button" className="pAdd" onClick={() => quick()}><Bag />Choose size</button>;
  else action = <button type="button" className="pAdd" disabled={pending === "cart:" + firstInStock.id} onClick={() => addToCart(firstInStock.id)}><Bag />Add to cart</button>;

  return (
    <article className="pCard" data-anim="">
      <div className={"pMedia" + (item.hoverImg ? " hasAlt" : "")}>
        <Link href={item.href} tabIndex={-1} aria-hidden="true">
          <Img className="pMain" src={item.img} alt="" width={450} height={560} sizes="(max-width:700px) 48vw, (max-width:1000px) 32vw, 24vw" priority={priority} />
          {item.hoverImg && <Img className="pAlt" src={item.hoverImg} alt="" width={450} height={560} sizes="(max-width:700px) 48vw, (max-width:1000px) 32vw, 24vw" />}
        </Link>
        {label && <span className="cardTag">{label}</span>}
        {lowStock && !soldOut && <span className="pLow">Only a few left</span>}
        <button type="button" className="pHeart" aria-label={(liked ? "Remove from wishlist: " : "Add to wishlist: ") + item.title} aria-pressed={liked}
          disabled={pending === "wish:" + item.id}
          onClick={() => (firstInStock ? toggleWishlist(item, firstInStock.id) : open("Enquiry", "Please share pricing and sizes for " + item.title))}>
          <Heart filled={liked} />
        </button>
        <button type="button" className="pQuick" onClick={() => quick()}><Eye />Quick view</button>
      </div>
      <div className="pBody">
        <small>{item.category}</small>
        <h3><Link href={item.href}>{item.title}</Link></h3>
        <PriceRow item={item} />
        {item.colours.length > 0 && (
          <div className="pSwatches" aria-label="Colours">
            {item.colours.slice(0, MAX_SWATCHES).map((c) => (
              <button type="button" key={c} title={c} aria-label={`${c}: quick view`} style={{ background: swatch(c) }} onClick={() => quick(c)} />
            ))}
            {item.colours.length > MAX_SWATCHES && <span>+{item.colours.length - MAX_SWATCHES}</span>}
          </div>
        )}
        {action}
      </div>
    </article>
  );
}
