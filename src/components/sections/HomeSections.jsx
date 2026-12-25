"use client";
// Homepage sections after "New arrivals". Products come from the shop context (the backend catalogue);
// sales ranking, reviews, banners and store settings are passed in by the homepage.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Img from "@/components/ui/ProductImage";
import ProductCard from "@/components/shop/ProductCard";
import { useShop } from "@/lib/shop-context";
import { OCCASIONS, matchesOccasion } from "@/lib/occasions";
import { readRecent, rememberViewed } from "@/lib/recent";
import { sareeShorts, showShorts } from "@/data/media";
import { site, WHOLESALE_MESSAGE } from "@/data/site";
import { pickPhotos } from "@/lib/product-photos";
import { testimonials } from "@/data/testimonials";
import { KalpamanStory, storyRows } from "@/components/sections/AboutMore";
import { batchEnter, EASE, enter, gsap, motionOK, useGSAP } from "@/lib/motion";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const hasBadge = (product, word) => product.badge.toLowerCase().includes(word);
const styles = (n) => `${n} ${n === 1 ? "style" : "styles"}`;

/** Eyebrow, title and lead for a homepage section; `action` is an optional link at the right. */
function Heading({ eyebrow, title, lead, action, center, override }) {
  // A title or subtitle written in the admin's homepage settings replaces the built-in one.
  if (override?.title) title = <span id={title?.props?.id}>{override.title}</span>;
  if (override?.subtitle) lead = override.subtitle;
  return (
    <div className={"homeHead" + (center ? " center" : "")} data-anim="">
      <div>
        {eyebrow && <p className="homeEyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {lead && <p className="homeLead">{lead}</p>}
      </div>
      {action && <Link className="homeLink" href={action.href}>{action.label} <span aria-hidden>→</span></Link>}
    </div>
  );
}

/** Heading rises in when the section scrolls into view. */
function useHeadingIn(scope, deps = []) {
  useGSAP(() => {
    if (!motionOK()) return;
    enter(".homeHead", { y: 26, scrollTrigger: { trigger: ".homeHead", start: "top 90%", once: true } });
  }, { scope, dependencies: deps });
}

/* ---------- Bestsellers: ranked by units sold, then styles marked "Bestseller" in the admin ---------- */
export function Bestsellers({ ranking = [], items, heading }) {
  const { products } = useShop();
  const root = useRef(null);
  const byId = new Map(products.map((p) => [p.id, p]));
  // Picked by hand in the admin (a collection), or ranked by sales and then the "Bestseller" badge.
  const manual = (items || []).map((p) => byId.get(p.id) || p);
  const sold = manual.length ? [] : ranking.map((r) => byId.get(r.productId)).filter(Boolean);
  const marked = manual.length ? [] : products.filter((p) => hasBadge(p, "bestseller") && !sold.includes(p));
  const picked = (manual.length ? manual : [...sold, ...marked]).slice(0, 8);
  const list = picked.length > 4 ? picked.slice(0, picked.length - (picked.length % 4)) : picked;

  useHeadingIn(root, [list.length]);
  useGSAP(() => { if (motionOK()) batchEnter(".homeRail > article", { y: 44, stagger: 0.08 }); }, { scope: root, dependencies: [list.length] });

  if (!list.length) return null;
  return (
    <section className="homeSection homeTint" ref={root} aria-labelledby="bestsellers-title">
      <div className="homeInner">
        <Heading eyebrow="Most loved" override={heading}
          title={<span id="bestsellers-title">Bestsellers</span>}
          lead={sold.length ? "The styles our customers order most, updated as orders come in." : "Customer favourites, picked by our studio."}
          action={{ href: "/collections", label: "Shop all" }} />
        <div className="homeRail" data-count={list.length}>
          {list.map((p, i) => <ProductCard key={p.id} item={p} tag={sold.includes(p) ? `No. ${i + 1}` : "Bestseller"} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Wholesale: for shops and boutiques ---------- */
const wholesalePoints = [
  { title: "Direct from the manufacturer", text: "Sarees and ladies dresses from the people who make them." },
  { title: "Same quality in bulk", text: "Large orders keep the fabric and embroidery of the sample you approved." },
  { title: "Pan India and global reach", text: "Tell us your city and quantities, and we will plan the order with you." },
];
export function Wholesale({ settings = {}, heading }) {
  const { open, products } = useShop();
  // Two real products: a saree for the large photo, an embroidered piece for the small one.
  const big = pickPhotos(products, 1, ["saree"])[0];
  const small = pickPhotos(products.filter((p) => p !== big), 1, ["embroider", "zari", "zardozi"])[0];
  const root = useRef(null);
  const whatsapp = (settings.whatsapp || site.whatsapp).replace(/\D/g, "");
  useGSAP(() => { if (motionOK()) enter(".wholesaleCopy > *", { y: 26, stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 78%", once: true } }); }, { scope: root });
  return (
    <section className="homeSection wholesale" ref={root} aria-labelledby="wholesale-title">
      <div className="homeInner wholesaleInner">
        {big && <div className="wholesalePhotos">
          <div><Img src={big.img} alt={big.alt || big.title} fill sizes="(max-width:900px) 92vw, 42vw" /></div>
          {small && <div><Img src={small.img} alt={small.alt || small.title} fill sizes="(max-width:900px) 40vw, 18vw" /></div>}
        </div>}
        <div className="wholesaleCopy">
          <h2 id="wholesale-title">{heading?.title || "Stock your shop with Kalpaman"}</h2>
          <p>{heading?.subtitle || "We are a manufacturer and wholesaler of sarees and ladies dresses, supplying shops and boutiques."}</p>
          <ul>{wholesalePoints.map((p) => <li key={p.title}><strong>{p.title}</strong><span>{p.text}</span></li>)}</ul>
          <div className="wholesaleActions">
            <Link href="/bulk-order">Place a bulk order</Link>
            <button type="button" onClick={() => open("Enquiry", WHOLESALE_MESSAGE)}>Ask for wholesale prices</button>
            <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(WHOLESALE_MESSAGE)}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Festive collection: a full-width banner ---------- */
export function FestiveBanner({ banner, heading }) {
  const { products } = useShop();
  const root = useRef(null);
  const festive = products.filter((p) => matchesOccasion(p, "festive"));
  // Styles the admin marked as festive or wedding come first in the collage.
  const featured = [...festive.filter((p) => hasBadge(p, "festive") || hasBadge(p, "wedding")), ...festive]
    .filter((p, i, all) => all.indexOf(p) === i && !p.img.startsWith("/images/kalpaman-logo"))
    .slice(0, 3);

  useGSAP(() => {
    if (!motionOK()) return;
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", once: true }, defaults: { ease: EASE } })
      .fromTo(".festiveCopy > *", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, clearProps: "opacity,visibility,transform" })
      .fromTo(".festiveArt > *", { autoAlpha: 0, y: 60, rotate: (i) => [-6, 0, 6][i] || 0 },
        { autoAlpha: 1, y: 0, rotate: 0, duration: 1.1, stagger: 0.12, ease: "expo.out", clearProps: "opacity,visibility,transform" }, "<0.15");
    // Gentle depth while scrolling past.
    gsap.to(".festiveArt", { yPercent: -8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.to(".festiveBg", { yPercent: 10, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
  }, { scope: root, dependencies: [featured.length, banner?.id] });

  if (!banner && !festive.length) return null;
  const title = banner?.title || heading?.title || null;
  const link = banner?.ctaLink || "/collections?occasion=festive";
  const external = /^https?:/i.test(link);
  const Cta = external ? "a" : Link;

  return (
    <section className={"festive" + (banner ? " hasPhoto" : "")} ref={root} aria-labelledby="festive-title">
      {banner && <div className="festiveBg">
        <Img src={banner.image} alt={banner.alt || banner.title || ""} fill sizes="100vw" />
      </div>}
      <div className="festiveInner">
        <div className="festiveCopy" data-anim="">
          <p className="homeEyebrow">{banner?.subtitle || "The festive collection"}</p>
          <h2 id="festive-title">{title || <>Celebrate in <em>silk &amp; gold</em></>}</h2>
          {!banner && <p>{heading?.subtitle || "Zari borders, zardozi yokes and rich drapes for Diwali, Eid, pujas and every celebration in between."}</p>}
          <div className="festiveActions">
            <Cta className="festiveCta" href={link} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {banner?.ctaLabel || "Shop festive wear"} <span aria-hidden>→</span>
            </Cta>
            {!banner && festive.length > 0 && <span className="festiveCount">{styles(festive.length)}</span>}
          </div>
        </div>
        {!banner && <div className="festiveArt" data-anim="" aria-hidden="true">
          {featured.map((p) => (
            <Link key={p.id} href={p.href} tabIndex={-1}>
              <Img src={p.img} alt="" fill sizes="(max-width:740px) 40vw, 22vw" />
            </Link>
          ))}
        </div>}
      </div>
    </section>
  );
}

/* ---------- Shop by occasion ---------- */
export function ShopByOccasion({ heading }) {
  const { products } = useShop();
  const root = useRef(null);
  const used = new Set();
  const cards = OCCASIONS.map((o) => {
    const matches = products.filter((p) => matchesOccasion(p, o.key));
    // A different photo on each card.
    const cover = matches.find((p) => !used.has(p.id) && !p.img.startsWith("/images/kalpaman-logo")) || matches[0];
    if (cover) used.add(cover.id);
    return { ...o, count: matches.length, cover };
  }).filter((o) => o.count > 0);

  useHeadingIn(root, [cards.length]);
  useGSAP(() => { if (motionOK()) batchEnter(".occasionGrid > a", { y: 50, stagger: 0.1 }); }, { scope: root, dependencies: [cards.length] });

  if (!cards.length) return null;
  return (
    <section className="homeSection" ref={root} aria-labelledby="occasion-title">
      <div className="homeInner">
        <Heading center override={heading} eyebrow="Dress for the moment" title={<span id="occasion-title">Shop by occasion</span>} />
        <div className="occasionGrid">
          {cards.map((o) => (
            <Link key={o.key} href={`/collections?occasion=${o.key}`} className="occasionCard" data-anim="">
              <Img src={o.cover.img} alt={o.cover.alt} fill sizes="(max-width:740px) 47vw, 24vw" />
              <span className="occasionText">
                <small>{o.line}</small>
                <strong>{o.name}</strong>
                <span>{styles(o.count)} <i aria-hidden>→</i></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Trending: styles marked "Trending" in the admin, as a photo mosaic ---------- */
export function Trending({ heading }) {
  const { products, wishlistEntry, toggleWishlist, pending } = useShop();
  const root = useRef(null);
  const list = products.filter((p) => hasBadge(p, "trending")).slice(0, 5);

  useHeadingIn(root, [list.length]);
  useGSAP(() => {
    if (!motionOK()) return;
    gsap.utils.toArray(".trendTile").forEach((tile, i) => {
      gsap.fromTo(tile, { autoAlpha: 0, clipPath: "inset(12% 12% 12% 12%)" },
        { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, delay: i * 0.08, ease: "expo.out", clearProps: "opacity,visibility,clipPath",
          scrollTrigger: { trigger: tile, start: "top 92%", once: true } });
    });
  }, { scope: root, dependencies: [list.length] });

  if (!list.length) return null;
  return (
    <section className="homeSection" ref={root} aria-labelledby="trending-title">
      <div className="homeInner">
        <Heading eyebrow="Right now" override={heading} title={<span id="trending-title">Trending collection</span>}
          lead="The pieces everyone is asking about this season." action={{ href: "/collections", label: "View all styles" }} />
        <div className="trendGrid" data-count={list.length}>
          {list.map((p, i) => {
            const variant = p.variants.find((v) => v.inStock) || p.variants[0];
            const liked = !!wishlistEntry(p.id);
            return (
              <article key={p.id} className="trendTile" data-anim="">
                <Link href={p.href}>
                  <Img src={p.img} alt={p.alt} fill sizes={i === 0 ? "(max-width:740px) 100vw, 45vw" : "(max-width:740px) 50vw, 28vw"} />
                  <span className="trendText">
                    <small>{p.category}</small>
                    <strong>{p.title}</strong>
                    <span>{p.price}</span>
                  </span>
                </Link>
                {variant && <button type="button" className="trendHeart" aria-label={"Wishlist " + p.title} aria-pressed={liked}
                  disabled={pending === "wish:" + p.id} onClick={() => toggleWishlist(p, variant.id)}>
                  <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill={liked ? "currentColor" : "none"}><path d="M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z" /></svg>
                </button>}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Brand assurance: from the checkout and returns settings ---------- */
const icons = {
  secure: "M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z M8.5 12l2.5 2.5 4.5-5",
  quality: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3Z",
  shipping: "M3 6h11v10H3z M14 9h4l3 3v4h-7 M7 19a2 2 0 1 0 0-.1 M17 19a2 2 0 1 0 0-.1",
  returns: "M4 9h12a4 4 0 0 1 0 8H9 M8 5 4 9l4 4",
};
export function BrandAssurance({ settings }) {
  const root = useRef(null);
  const payment = settings.onlinePaymentEnabled && settings.codEnabled ? "Pay safely online, or choose cash on delivery."
    : settings.codEnabled ? "Cash on delivery available on your order." : "Encrypted, secure online payments.";
  const shipping = settings.freeShippingAbove > 0
    ? { title: "Free delivery", text: `On orders above ${rupees.format(settings.freeShippingAbove)}${settings.shippingFee ? `; ${rupees.format(settings.shippingFee)} below that.` : "."}` }
    : settings.loaded && settings.shippingFee === 0 ? { title: "Free delivery", text: "On every order, across India." }
    : { title: "Careful delivery", text: "Packed with care and shipped to your door." };
  const items = [
    { icon: "secure", title: "Secure payments", text: payment },
    { icon: "quality", title: "Checked piece by piece", text: "Every saree and dress is inspected for stitching, colour and finish before it ships." },
    { icon: "shipping", ...shipping },
    settings.returnWindowDays > 0
      ? { icon: "returns", title: `Easy ${settings.returnWindowDays}-day returns`, text: `Not quite right? Return eligible styles within ${settings.returnWindowDays} days of delivery.` }
      : { icon: "returns", title: "Here to help", text: "Questions about sizing or an order? Our team will sort it out." },
  ];

  useGSAP(() => { if (motionOK()) batchEnter(".assureGrid > div", { y: 30, stagger: 0.1 }); }, { scope: root });

  return (
    <section className="assure" ref={root} aria-label="Shopping with Kalpaman Fashion">
      <div className="assureGrid">
        {items.map((item) => (
          <div key={item.icon} data-anim="">
            <span className="assureIcon">
              <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={icons[item.icon]} /></svg>
            </span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Customer reviews: approved reviews from the backend only ---------- */
function Stars({ rating }) {
  return <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>{"★★★★★".slice(0, rating)}<i>{"★★★★★".slice(rating)}</i></span>;
}
export function Reviews({ reviews: approved = [], heading }) {
  const root = useRef(null);
  const track = useRef(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const paused = useRef(false);
  // Approved website reviews come first; real reviews collected elsewhere (src/data/testimonials.js) fill in.
  const reviews = [
    ...approved,
    ...testimonials.filter((t) => t.text && t.name).map((t, i) => ({
      id: "t" + i, rating: Math.max(1, Math.min(5, Number(t.rating) || 5)), title: t.title || "", body: t.text,
      author: t.name, place: [t.city, t.source && "via " + t.source].filter(Boolean).join(" · "),
    })),
  ].slice(0, 9);
  useHeadingIn(root, [reviews.length]);
  useGSAP(() => { if (motionOK()) batchEnter(".reviewSteps > li", { y: 36, stagger: 0.1 }); }, { scope: root, dependencies: [reviews.length] });

  // The cards slide sideways: dots show where you are, and it moves on by itself every 6 seconds
  // unless the pointer is over it or motion is turned off.
  const goTo = (i) => { const el = track.current; if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" }); };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => { setPages(Math.max(1, Math.round(el.scrollWidth / el.clientWidth))); setPage(Math.round(el.scrollLeft / el.clientWidth)); };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const timer = motionOK() && setInterval(() => {
      if (paused.current || document.hidden) return;
      const last = Math.round(el.scrollWidth / el.clientWidth) - 1;
      const next = Math.round(el.scrollLeft / el.clientWidth) + 1;
      el.scrollTo({ left: (next > last ? 0 : next) * el.clientWidth, behavior: "smooth" });
    }, 6000);
    return () => { el.removeEventListener("scroll", measure); window.removeEventListener("resize", measure); if (timer) clearInterval(timer); };
  }, [reviews.length]);

  if (!reviews.length) return <ReviewInvite heading={heading} root={root} />;
  return (
    <section className="homeSection loveReviews" ref={root} aria-labelledby="reviews-title">
      <div className="homeInner">
        <h2 id="reviews-title" className="loveTitle">{heading?.title || "Know From People Who Love Us!"}</h2>
        <div className="loveTrack" ref={track} tabIndex={0} aria-label="Customer reviews"
          onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}
          onFocus={() => { paused.current = true; }} onBlur={() => { paused.current = false; }}>
          {reviews.map((r) => (
            <figure key={r.id} className="loveCard">
              <Stars rating={r.rating} />
              {r.title && <h3>{r.title}</h3>}
              <blockquote>{r.body}</blockquote>
              <figcaption>
                <strong>{r.author}</strong>
                {r.product && <Link href={r.product.href}>Bought {r.product.name}</Link>}
                {!r.product && r.place && <small>{r.place}</small>}
              </figcaption>
            </figure>
          ))}
        </div>
        {pages > 1 && <div className="loveDots">
          {Array.from({ length: pages }, (_, i) => <button key={i} type="button" aria-label={`Show reviews ${i + 1} of ${pages}`} aria-pressed={i === page} onClick={() => goTo(i)} />)}
        </div>}
      </div>
    </section>
  );
}

/* Before the first review is approved: no made-up quotes, just how real reviews get here and a way to write one. */
const REVIEW_STEPS = [
  { title: "Receive your order", text: "Reviews come only from customers whose order has been delivered." },
  { title: "Rate and write", text: "Open the piece you bought, give it stars and tell others about the fabric, fit and finish." },
  { title: "See it here", text: "Once our team approves it, your review appears on the product and on this page." },
];
function ReviewInvite({ heading, root }) {
  const chat = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Kalpaman Fashion, I'd like to share my feedback on my order.")}`;
  return (
    <section className="homeSection homeTint reviewInvite" ref={root} aria-labelledby="reviews-title">
      <div className="homeInner">
        <Heading center override={heading} eyebrow="Customer reviews" title={<span id="reviews-title">Shopped with us? Share your review</span>}
          lead="Every review on our site is from a real customer. Yours helps other shoppers choose with confidence." />
        <ol className="reviewSteps">
          {REVIEW_STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="reviewStepNo" aria-hidden>{i + 1}</span>
              <span className="stars" aria-hidden>★★★★★</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="reviewInviteActions">
          <Link href="/account/orders">Review my order</Link>
          <a href={chat} target="_blank" rel="noopener noreferrer">Send feedback on WhatsApp</a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Instagram account (src/data/site.js or the admin settings), then saree shorts (src/data/media.js) ---------- */
const INSTAGRAM_HOME = "https://www.instagram.com/";
/** "@handle" from a profile link, or "" for the plain Instagram home page. */
const handleOf = (url) => {
  try { const name = new URL(url).pathname.split("/").filter(Boolean)[0]; return name ? "@" + name : ""; } catch { return ""; }
};
const InstaIcon = ({ size = 18 }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".9" fill="currentColor" stroke="none" />
  </svg>
);

/** The account's latest posts, live from Instagram's own profile embed: new posts appear by themselves. */
export function Inspiration({ instagramUrl, heading }) {
  const root = useRef(null);
  const href = instagramUrl || INSTAGRAM_HOME;
  const handle = handleOf(href);
  useGSAP(() => { if (motionOK()) enter(".igLiveCopy > *", { y: 26, stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 80%", once: true } }); }, { scope: root });

  return (
    <>
      <section className="homeSection igSection" ref={root} aria-labelledby="insta-title">
        <div className="homeInner igLive">
          <div className="igLiveCopy">
            <Image className="igLiveLogo" src="/images/kalpaman-logo.png" alt="" width={112} height={112} />
            <h2 id="insta-title">{heading?.title || "Follow us on Instagram"}</h2>
            {handle && <a className="igLiveHandle" href={href} target="_blank" rel="noopener noreferrer"><InstaIcon size={20} />{handle}</a>}
            <p>{heading?.subtitle || "Our latest drapes, new arrivals and videos, straight from our account."}</p>
            <a className="igLiveButton" href={href} target="_blank" rel="noopener noreferrer">Follow us <span aria-hidden>→</span></a>
          </div>
          {/* Only the posts show: Instagram's own header is cropped off in kalpaman.css (.igCrop). */}
          {handle && <div className="igLiveFrame"><div className="igSize"><div className="igCrop">
            <iframe src={`https://www.instagram.com/${handle.slice(1)}/embed/`} title={`Latest Instagram posts from ${handle}`} loading="lazy" scrolling="no" />
          </div></div></div>}
        </div>
      </section>
      {showShorts && <SareeShorts instagramUrl={href} />}
    </>
  );
}

/** One short: plays muted on hover when its video file exists; otherwise the poster links to Instagram. */
function ShortCard({ short, instagramUrl, onPlay }) {
  const video = useRef(null);
  const [missing, setMissing] = useState(false);
  const preview = (on) => {
    if (missing || !video.current) return;
    if (on) video.current.play().catch(() => {}); else { video.current.pause(); video.current.currentTime = 0; }
  };
  const inner = <>
    <Image src={short.poster} alt="" fill sizes="(max-width:740px) 60vw, 22vw" />
    {!missing && <video ref={video} src={short.video} muted loop playsInline preload="metadata" onError={() => setMissing(true)} />}
    <span className="shortShade" />
    <span className="shortPlay" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7Z" /></svg></span>
    <span className="shortText"><small>{short.tag}</small><strong>{short.title}</strong></span>
  </>;
  return missing
    ? <a className="shortCard" href={instagramUrl} target="_blank" rel="noopener noreferrer" data-anim="" aria-label={short.title + " on Instagram"}>{inner}</a>
    : <button type="button" className="shortCard" data-anim="" aria-label={"Play: " + short.title}
        onMouseEnter={() => preview(true)} onMouseLeave={() => preview(false)} onFocus={() => preview(true)} onBlur={() => preview(false)}
        onClick={() => onPlay(short)}>{inner}</button>;
}

export function SareeShorts({ instagramUrl }) {
  const root = useRef(null);
  const player = useRef(null);
  const [playing, setPlaying] = useState(null);
  useHeadingIn(root);
  useGSAP(() => { if (motionOK()) batchEnter(".shortRail > *", { y: 36, stagger: 0.08 }); }, { scope: root });
  useEffect(() => { if (playing) player.current?.showModal(); else player.current?.close(); }, [playing]);

  return (
    <section className="homeSection homeTint shorts" ref={root} aria-labelledby="shorts-title">
      <div className="homeInner">
        <Heading center eyebrow="Saree shorts" title={<span id="shorts-title">Watch the drape</span>}
          lead="Quick styling tips, close-ups of the craft and our newest silks, in motion." />
        <div className="shortRail">
          {sareeShorts.map((short) => <ShortCard key={short.video} short={short} instagramUrl={instagramUrl} onPlay={setPlaying} />)}
        </div>
      </div>
      <dialog ref={player} className="shortPlayer" onClose={() => setPlaying(null)} aria-label={playing?.title || "Video"}
        onClick={(e) => { if (e.target === e.currentTarget) setPlaying(null); }}>
        <button type="button" className="shortClose" aria-label="Close video" onClick={() => setPlaying(null)}>×</button>
        {playing && <video key={playing.video} src={playing.video} poster={playing.poster} controls autoPlay playsInline />}
        {playing && <p>{playing.title}</p>}
      </dialog>
    </section>
  );
}

/* ---------- A row of product cards (used by several blocks below) ---------- */
export function ProductRow({ id, eyebrow, title, lead, action, list, heading, tint }) {
  const root = useRef(null);
  useHeadingIn(root, [list.length]);
  useGSAP(() => { if (motionOK()) batchEnter(".homeRail > article", { y: 44, stagger: 0.08 }); }, { scope: root, dependencies: [list.length] });
  if (!list.length) return null;
  // Full rows only (4 a row on desktop, 2 on phones): 6 or 7 products show as 4, 9+ as 8. "View all" has the rest.
  if (list.length > 4) list = list.slice(0, Math.min(8, list.length - (list.length % 4)));
  return (
    <section className={"homeSection" + (tint ? " homeTint" : "")} ref={root} aria-labelledby={id}>
      <div className="homeInner">
        <Heading eyebrow={eyebrow} override={heading} title={<span id={id}>{title}</span>} lead={lead} action={action} />
        <div className="homeRail" data-count={list.length}>
          {list.map((p) => <ProductCard key={p.id} item={p} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Featured collections: curated groups from the admin ---------- */
export function FeaturedCollections({ collections = [], heading }) {
  const root = useRef(null);
  useHeadingIn(root, [collections.length]);
  useGSAP(() => { if (motionOK()) batchEnter(".collectionGrid > a", { y: 40, stagger: 0.1 }); }, { scope: root, dependencies: [collections.length] });
  const shown = collections.filter((c) => c.image || c.products?.length);
  if (!shown.length) return null;
  return (
    <section className="homeSection" ref={root} aria-labelledby="collections-title">
      <div className="homeInner">
        <Heading center override={heading} eyebrow="Curated edits" title={<span id="collections-title">Featured collections</span>} />
        <div className="collectionGrid" data-count={Math.min(shown.length, 3)}>
          {shown.slice(0, 6).map((c) => {
            const cover = c.image || c.products.find((p) => !p.img.startsWith("/images/kalpaman-logo"))?.img || c.products[0].img;
            return (
              <Link key={c.slug} href={`/collections?collection=${c.slug}`} className="collectionCard" data-anim="">
                <Img src={cover} alt="" fill sizes="(max-width:740px) 100vw, 33vw" />
                <span>
                  <strong>{c.name}</strong>
                  {c.description && <small>{c.description.length > 90 ? c.description.slice(0, 88).trimEnd() + "…" : c.description}</small>}
                  <em>{c.products ? styles(c.products.length) + " · " : ""}Explore <i aria-hidden>→</i></em>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Recently viewed: kept in this browser only ---------- */
export function RecentlyViewed({ exclude, heading }) {
  const { products } = useShop();
  const [ids, setIds] = useState(null);
  useEffect(() => { setIds(readRecent()); }, []);
  if (!ids) return null; // nothing until the browser has been read, so the server and browser agree
  const byId = new Map(products.map((p) => [p.id, p]));
  const list = ids.filter((id) => id !== exclude).map((id) => byId.get(id)).filter(Boolean).slice(0, 8);
  return <ProductRow id="recent-title" eyebrow="Pick up where you left off" title={"Recently viewed"} list={list} heading={heading} />;
}

/** Records a product page visit for "Recently viewed". */
export function TrackView({ id }) {
  useEffect(() => { rememberViewed(id); }, [id]);
  return null;
}

/* ---------- Blocks built in the admin's homepage settings ---------- */
export function ProductGridBlock({ heading, content, items }) {
  const { products, scope, categoryHref } = useShop();
  const limit = Number(content?.limit) || 8;
  let list = items || products;
  if (!items && content?.source === "category" && content.sourceSlug) list = products.filter((p) => scope(content.sourceSlug).includes(p.categorySlug));
  const link = content?.source === "category" && content.sourceSlug ? categoryHref(content.sourceSlug)
    : content?.source === "collection" && content.sourceSlug ? `/collections?collection=${content.sourceSlug}` : "/collections";
  return <ProductRow id={"block-" + (heading?.key || "products")} title={heading?.title || "Shop the edit"} lead={heading?.subtitle}
    list={list.slice(0, limit)} action={{ href: link, label: "View all" }} />;
}

export function ImageTextBlock({ heading, content }) {
  const root = useRef(null);
  useGSAP(() => { if (motionOK()) enter(".imageText > *", { y: 30, stagger: 0.12, scrollTrigger: { trigger: root.current, start: "top 80%", once: true } }); }, { scope: root });
  const link = content?.ctaLink || "";
  const external = /^https?:/i.test(link);
  return (
    <section className="homeSection" ref={root}>
      <div className="homeInner imageText">
        {content?.imageUrl && <div className="imageTextPhoto" data-anim=""><Img src={content.imageUrl} alt="" fill sizes="(max-width:900px) 100vw, 50vw" /></div>}
        <div className="imageTextCopy" data-anim="">
          {heading?.subtitle && <p className="homeEyebrow">{heading.subtitle}</p>}
          {heading?.title && <h2>{heading.title}</h2>}
          {content?.body && content.body.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
          {link && content?.ctaLabel && (external
            ? <a className="homeButton" href={link} target="_blank" rel="noopener noreferrer">{content.ctaLabel}</a>
            : <Link className="homeButton" href={link}>{content.ctaLabel}</Link>)}
        </div>
      </div>
    </section>
  );
}

export function TextBlock({ heading, content }) {
  return (
    <section className="homeSection">
      <div className="homeInner textBlock">
        {heading?.subtitle && <p className="homeEyebrow">{heading.subtitle}</p>}
        {heading?.title && <h2>{heading.title}</h2>}
        {(content?.body || "").split(/\n\s*\n/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
      </div>
    </section>
  );
}


/* ---------- Our story (short): one photo at a time, changing as the visitor scrolls ---------- */
/**
 * The section stays pinned under the header while the page scrolls past it, and shows one part of the story
 * at a time: the shop first, then the designs, then retail and wholesale. Scrolling back goes back through them.
 * Visitors who prefer less motion get the three parts one under the other instead.
 */
export function HomeStory() {
  const { products } = useShop();
  const rows = storyRows(products);
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const [header, setHeader] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (!motionOK()) { setStill(true); return; }
    const update = () => {
      const box = track.current?.getBoundingClientRect();
      if (!box) return;
      const top = document.querySelector(".shopTop")?.offsetHeight || 0;
      setHeader(top);
      // How far through the pinned stretch the page has scrolled, from 0 to 1.
      const travel = box.height - (window.innerHeight - top);
      const done = Math.min(1, Math.max(0, (top - box.top) / Math.max(1, travel)));
      setActive(Math.min(rows.length - 1, Math.floor(done * rows.length)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [rows.length]);

  // A dot scrolls the page to that part of the story.
  function show(i) {
    const box = track.current.getBoundingClientRect();
    const travel = box.height - (window.innerHeight - header);
    const y = window.scrollY + box.top - header + travel * ((i + 0.5) / rows.length);
    window.scrollTo({ top: y, behavior: "smooth" });
  }

  if (still) return <KalpamanStory compact products={products} />;
  const pad = (n) => String(n).padStart(2, "0");
  return (
    <section className="splitStory" aria-label="The Kalpaman story" style={{ "--steps": rows.length, "--header": header + "px" }}>
      <div className="splitTrack" ref={track}>
        <div className="splitStage">
          {/* Left: the photo, filling its half; the next one crossfades in with a slow zoom. */}
          <div className="splitPhotos">
            {rows.map((row, i) => {
              const Photo = row.photo.product ? Img : Image;
              return (
                <div key={row.title} className="splitPhoto" data-state={i === active ? "on" : i < active ? "past" : "next"} aria-hidden={i !== active}>
                  <Photo src={row.photo.src} alt={row.photo.alt} fill sizes="(max-width: 800px) 90vw, 40vw" className="splitWhole" />
                </div>
              );
            })}
          </div>
          {/* Right: a short heading and paragraph, centred; small dots show which part is showing. */}
          <div className="splitPanel">
            <div className="splitTexts">
              {rows.map((row, i) => (
                <div key={row.title} className="splitText" data-state={i === active ? "on" : i < active ? "past" : "next"} aria-hidden={i !== active}>
                  <h3>{row.title}</h3>
                  <p className="splitBody">{row.short}</p>
                  {row.links && <div className="splitLinks">{row.links.map((l) => <Link key={l.href} href={l.href} tabIndex={i === active ? 0 : -1}>{l.label}</Link>)}</div>}
                </div>
              ))}
            </div>
            <div className="splitFoot">
              <div className="splitDots">
                {rows.map((row, i) => <button key={row.title} type="button" aria-label={row.title} aria-pressed={i === active} onClick={() => show(i)} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
