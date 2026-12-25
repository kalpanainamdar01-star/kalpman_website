"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useShop } from "@/components/layout/Navbar";
import Img from "@/components/ui/ProductImage";
import { WHOLESALE_MESSAGE } from "@/data/site";
import { EASE, gsap, motionOK, useGSAP } from "@/lib/motion";

export const INTRO_SEEN = "kalpamanIntroSeen";
const AUTO_ENTER_SECONDS = 10;
const RING_TEXT = "Manufacturer and Wholesaler \u2022 Saree and Ladies Dresses \u2022 ";

const PROMISES = [
  { title: "Direct from the manufacturer", icon: <><path d="M3 21V9l6 4V9l6 4V5h6v16Z" /><path d="M7 17h2M12 17h2M17 17h1" /></> },
  { title: "Retail and wholesale", icon: <><path d="M4 8h16l-1.5 12h-13Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></> },
  { title: "Pan India delivery", icon: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></> },
];

/** Up to 12 product photos, taking one category at a time so sarees, dresses and festive wear mix. */
function photoWall(products) {
  const groups = new Map();
  for (const p of products) {
    if (!p.img || p.img.startsWith("/images/")) continue;
    if (!groups.has(p.categorySlug)) groups.set(p.categorySlug, []);
    groups.get(p.categorySlug).push(p);
  }
  const lists = [...groups.values()];
  const picks = [];
  for (let round = 0; picks.length < 12 && lists.some((l) => l[round]); round++)
    for (const list of lists) if (list[round] && picks.length < 12) picks.push(list[round]);
  return picks;
}

/**
 * Opening screen shown when the site is opened at the homepage, once per browser session:
 * the logo seal and promise on the left, three slowly drifting columns of real product photos on the right.
 * "Shop the collection" (or the countdown) slides it away; "Wholesale enquiry" also opens the enquiry form.
 */
export default function Intro() {
  const shop = useShop();
  const root = useRef(null);
  const timer = useRef(null);
  const [open, setOpen] = useState(true);
  const [paused, setPaused] = useState(false);
  const picks = photoWall(shop?.products ?? []);
  const columns = [0, 1, 2].map((c) => picks.filter((_, i) => i % 3 === c));
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = matchMedia("(max-width: 900px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const shown = narrow ? [picks] : columns;

  function enter(then) {
    if (!root.current || !open) return;
    try { sessionStorage.setItem(INTRO_SEEN, "1"); } catch {}
    const finish = () => {
      setOpen(false);
      window.dispatchEvent(new Event("kalpaman:intro-done"));
      then?.();
    };
    if (!motionOK()) return finish();
    timer.current?.kill();
    gsap.timeline({ onComplete: finish })
      .to(root.current.querySelectorAll(".kiCopy > *"), { autoAlpha: 0, y: -20, duration: 0.4, stagger: 0.035, ease: "power2.in" })
      .to(root.current.querySelectorAll(".kiCol"), { yPercent: -12, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: "power2.in" }, "<")
      .to(root.current, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, "-=0.2");
  }
  const wholesale = () => enter(() => shop?.open?.("Enquiry", WHOLESALE_MESSAGE));

  // Already seen this session (the layout script also hides it before first paint).
  useEffect(() => {
    try { if (sessionStorage.getItem(INTRO_SEEN)) { setOpen(false); window.dispatchEvent(new Event("kalpaman:intro-done")); } } catch {}
  }, []);

  // Entrance: the seal turns in, the words rise, then the photo columns climb into place.
  useGSAP(() => {
    if (!motionOK()) return;
    gsap.timeline({ defaults: { ease: EASE } })
      .fromTo(".kiSeal", { autoAlpha: 0, scale: 0.7, rotate: -40 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.2, ease: "expo.out" })
      .fromTo(".kiCopy > :not(.kiSeal)", { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.09 }, "<0.25")
      .fromTo(".kiRule", { scaleX: 0 }, { scaleX: 1, duration: 0.9, transformOrigin: "0 50%" }, "<0.35")
      .fromTo(".kiCol", { autoAlpha: 0, y: 120 }, { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.14, ease: "expo.out" }, 0.2);
  }, { scope: root });

  // Countdown to the homepage, shown as a fill on the main button; paused while the visitor hovers or focuses the screen.
  useGSAP(() => {
    if (!open) return;
    timer.current = gsap.fromTo(".introCountdown", { scaleX: 0 }, {
      scaleX: 1, duration: AUTO_ENTER_SECONDS, ease: "none", transformOrigin: "0 50%", delay: 1.4, onComplete: () => enter(),
    });
  }, { scope: root, dependencies: [open] });
  useEffect(() => { paused ? timer.current?.pause() : timer.current?.resume(); }, [paused]);

  if (!open) return null;
  return (
    <div className="intro kIntro" ref={root} role="dialog" aria-modal="true" aria-labelledby="introTitle"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}>
      <button type="button" className="kiSkip" onClick={() => enter()}>Skip <span aria-hidden>→</span></button>

      <div className="kiCopy">
        <div className="kiSeal" aria-hidden="true">
          <svg className="kiRing" viewBox="0 0 200 200">
            <defs><path id="kiRingPath" d="M100 100m-84 0a84 84 0 1 1 168 0a84 84 0 1 1-168 0" /></defs>
            <text><textPath href="#kiRingPath" textLength="522" lengthAdjust="spacing">{RING_TEXT}</textPath></text>
          </svg>
          <Image src="/images/kalpaman-logo.png" alt="" width={240} height={240} priority />
        </div>
        <p className="kiEyebrow">Kalpaman Fashion Private Limited</p>
        <h1 id="introTitle">Made in our house,<span>worn for every occasion.</span></h1>
        <span className="kiRule" aria-hidden="true" />
        <p className="kiLead">
          Sarees and ladies dresses straight from the manufacturer, for your own wardrobe and for your shop.
        </p>
        <div className="kiActions">
          <button type="button" className="introEnter" onClick={() => enter()}>
            Shop the collection <span aria-hidden>→</span>
            <i className="introCountdown" aria-hidden="true" />
          </button>
          <button type="button" className="introLink" onClick={wholesale}>Wholesale enquiry</button>
        </div>
        <ul className="kiPromises">
          {PROMISES.map((p) => (
            <li key={p.title}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p.icon}</svg>
              {p.title}
            </li>
          ))}
        </ul>
      </div>

      {picks.length >= 3 && (
        <div className="kiWall" aria-hidden="true">
          {shown.map((list, c) => (
            <div className="kiCol" key={c}>
              {/* Each column is drawn twice so the drift can loop without a gap. */}
              <div className="kiTrack">
                {[...list, ...list].map((p, i) => (
                  <figure className="kiCard" key={p.id + "-" + i}>
                    <Img src={p.img} alt="" fill sizes="(max-width: 900px) 40vw, 18vw" priority={i === 0} loading={i < list.length ? "eager" : "lazy"} />
                    <figcaption>{p.category}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
