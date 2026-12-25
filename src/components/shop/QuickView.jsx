"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Img from "@/components/ui/ProductImage";
import { useShop } from "@/lib/shop-context";
import { swatch } from "@/lib/colours";
import { EASE, gsap, motionOK, useGSAP } from "@/lib/motion";
import { Heart, PriceRow } from "@/components/shop/ProductCard";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Quick view: photos, colour and size, add to cart and wishlist, without leaving the page. */
export default function QuickView({ product, colour: startColour, onClose }) {
  const { user, wishlistEntry, cartEntry, toggleWishlist, addToCart, buyNow, pending, open } = useShop();
  const dialog = useRef(null);
  const [photo, setPhoto] = useState(0);
  const variants = product?.variants || [];
  const colours = product?.colours || [];
  const [colour, setColour] = useState(startColour || colours[0] || "");
  const forColour = colour ? variants.filter((v) => v.colour === colour) : variants;
  const choices = forColour.length ? forColour : variants;
  const [variantId, setVariantId] = useState("");
  const variant = choices.find((v) => v.id === variantId) || choices.find((v) => v.inStock) || choices[0];

  useEffect(() => {
    if (!product) return;
    setPhoto(0);
    setColour(startColour || product.colours[0] || "");
    setVariantId("");
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [product, startColour]);

  useGSAP(() => {
    if (!product || !motionOK()) return;
    gsap.fromTo(dialog.current, { autoAlpha: 0, y: 30, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: EASE, clearProps: "opacity,visibility,transform" });
    gsap.fromTo(".qvInfo > *", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.04, delay: 0.1, ease: EASE, clearProps: "opacity,visibility,transform" });
  }, { scope: dialog, dependencies: [product] });

  if (!product) return <dialog ref={dialog} className="quickView" onClose={onClose} />;

  const close = () => { dialog.current?.close(); };
  const liked = !!wishlistEntry(product.id);
  const inCart = !!cartEntry(product.id);
  const images = product.images.length ? product.images : [{ url: product.img, alt: product.alt }];
  const shown = images[Math.min(photo, images.length - 1)];
  // Signed-out shoppers are asked to log in; the quick view steps aside for the login window.
  const needLogin = () => { if (user) return false; close(); open("Login"); return true; };
  const add = () => { if (!needLogin() && variant) addToCart(variant.id); };
  const buy = () => { if (!needLogin() && variant) { close(); buyNow(variant.id); } };
  const wish = () => { if (!needLogin() && variant) toggleWishlist(product, variant.id); };
  const label = (v) => v.size || "One size";

  return (
    <dialog ref={dialog} className="quickView" aria-labelledby="qv-title" onClose={onClose}
      onClick={(e) => { if (e.target === dialog.current) close(); }}>
      <button type="button" className="qvClose" aria-label="Close quick view" onClick={close}>×</button>
      <div className="qvGrid">
        <div className="qvGallery">
          <div className="qvPhoto">
            <Img key={shown.url} src={shown.url} alt={shown.alt || product.title} fill sizes="(max-width:800px) 92vw, 440px" />
          </div>
          {images.length > 1 && <div className="qvThumbs">
            {images.slice(0, 6).map((image, i) => (
              <button type="button" key={image.url} aria-label={`Photo ${i + 1}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}>
                <Img src={image.url} alt="" width={64} height={80} />
              </button>
            ))}
          </div>}
        </div>
        <div className="qvInfo">
          <small>{product.category}</small>
          <h2 id="qv-title">{product.title}</h2>
          {variant?.price ? (
            <p className="pPrice qvPrice">
              <strong>{rupees.format(variant.price)}</strong>
              {variant.compareAtPrice > variant.price && <><s>{rupees.format(variant.compareAtPrice)}</s><em>{Math.round((1 - variant.price / variant.compareAtPrice) * 100)}% OFF</em></>}
            </p>
          ) : <PriceRow item={product} className="pPrice qvPrice" />}
          {product.description && <p className="qvText">{product.description.length > 220 ? product.description.slice(0, 217).trimEnd() + "…" : product.description}</p>}
          {colours.length > 0 && <fieldset className="qvOptions">
            <legend>Colour: <b>{colour}</b></legend>
            <div className="qvSwatches">
              {colours.map((c) => <button type="button" key={c} title={c} aria-label={c} aria-pressed={c === colour} style={{ background: swatch(c) }}
                onClick={() => { setColour(c); setVariantId(""); }} />)}
            </div>
          </fieldset>}
          {choices.length > 1 && <fieldset className="qvOptions">
            <legend>Size</legend>
            <div className="qvSizes">
              {choices.map((v) => <button type="button" key={v.id} aria-pressed={variant?.id === v.id} disabled={!v.inStock}
                onClick={() => setVariantId(v.id)}>{label(v)}</button>)}
            </div>
          </fieldset>}
          {variant?.onlyLeft && <p className="qvLow">Only {variant.onlyLeft} left in this size</p>}
          <div className="qvActions">
            {!variant ? <button type="button" className="pAdd" onClick={() => { close(); open("Enquiry", "Please share pricing and sizes for " + product.title); }}>Enquire now</button>
              : inCart ? <button type="button" className="pAdd" onClick={() => { close(); open("Cart"); }}>View cart →</button>
              : !variant.inStock ? <button type="button" className="pAdd" disabled>Sold out</button>
              : <button type="button" className="pAdd" disabled={pending === "cart:" + variant.id} onClick={add}>Add to cart</button>}
            {variant?.inStock && <button type="button" className="qvBuy" disabled={pending === "cart:" + variant.id} onClick={buy}>Buy now</button>}
            <button type="button" className="qvHeart" aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={liked} disabled={!variant || pending === "wish:" + product.id} onClick={wish}><Heart filled={liked} /></button>
          </div>
          <Link className="qvMore" href={product.href} onClick={close}>View full details →</Link>
        </div>
      </div>
    </dialog>
  );
}
