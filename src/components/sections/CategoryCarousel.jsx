"use client";
import { useRef } from "react";
import { useShop } from "@/components/layout/Navbar";
import Img from "@/components/ui/ProductImage";
import { gsap, motionOK, useGSAP } from "@/lib/motion";

const STEP_SECONDS = 2.6;

function Circle({ category, count, onClick, copy }) {
  return (
    <button className="catCircle" onClick={onClick} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}>
      <span className="catRing">
        <span className="catPhoto"><Img src={category.image} alt="" fill sizes="(max-width:740px) 30vw, 200px" /></span>
      </span>
      <span className="catName">{category.name}</span>
      <small>{count} {count === 1 ? "style" : "styles"}</small>
    </button>
  );
}

/**
 * "Shop by category" as one row of round photos that slides along one category at a time, in a loop.
 * The set is rendered twice so the row can wrap around without a jump; it pauses on hover or focus.
 */
export default function CategoryCarousel() {
  const { topCategories, products, scope, browse } = useShop();
  const root = useRef(null);
  const items = topCategories.map((c) => {
    const inCategory = products.filter((p) => scope(c.slug).includes(p.categorySlug));
    return { category: { ...c, image: c.image || inCategory[0]?.img || "/images/kalpaman-logo.png" }, count: inCategory.length };
  });
  const looping = items.length > 1;

  const { contextSafe } = useGSAP(() => {
    const track = root.current.querySelector(".catTrack");
    const ring = gsap.utils.toArray(".catRing", root.current);
    // Entrance: circles rise in one after another and their dashed rings turn into place.
    if (motionOK()) {
      gsap.fromTo(".catCircle", { autoAlpha: 0, y: 40 }, {
        autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out", clearProps: "opacity,visibility,transform",
        scrollTrigger: { trigger: root.current, start: "top 90%", once: true },
      });
      gsap.fromTo(ring, { "--spin": "-90deg" }, { "--spin": "0deg", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 90%", once: true } });
    }
    if (!looping || !motionOK()) return;

    const state = root.current.carousel = { index: 0, paused: false };
    const width = () => track.children[0].getBoundingClientRect().width;
    state.go = (direction) => {
      const n = items.length;
      // Wrap first so both directions always have a copy to slide into.
      if (direction > 0 && state.index >= n) { state.index -= n; gsap.set(track, { x: -state.index * width() }); }
      if (direction < 0 && state.index <= 0) { state.index += n; gsap.set(track, { x: -state.index * width() }); }
      state.index += direction;
      gsap.to(track, { x: -state.index * width(), duration: 0.9, ease: "power3.inOut", overwrite: true });
    };
    const tick = () => { if (!state.paused) state.go(1); state.timer = gsap.delayedCall(STEP_SECONDS, tick); };
    state.timer = gsap.delayedCall(STEP_SECONDS + 1, tick);
    const onResize = () => gsap.set(track, { x: -state.index * width() });
    window.addEventListener("resize", onResize);
    return () => { state.timer?.kill(); window.removeEventListener("resize", onResize); };
  }, { scope: root, dependencies: [items.length] });

  const pause = (paused) => { if (root.current?.carousel) root.current.carousel.paused = paused; };
  // A manual step restarts the countdown, so the automatic slide never fires right on top of it.
  const step = contextSafe((direction) => {
    const state = root.current?.carousel;
    if (!state) return;
    state.go(direction);
    state.timer?.kill();
    state.timer = gsap.delayedCall(STEP_SECONDS, function tick() {
      if (!state.paused) state.go(1);
      state.timer = gsap.delayedCall(STEP_SECONDS, tick);
    });
  });

  if (!items.length) return null;
  return (
    <div className="catCarousel" ref={root} data-anim="" role="group" aria-roledescription="carousel" aria-label="Shop by category"
      onMouseEnter={() => pause(true)} onMouseLeave={() => pause(false)}
      onFocusCapture={() => pause(true)} onBlurCapture={() => pause(false)}>
      {looping && <button type="button" className="catArrow prev" aria-label="Previous categories" onClick={() => step(-1)}>‹</button>}
      <div className="catViewport">
        <div className="catTrack">
          {items.map(({ category, count }) => <Circle key={category.id} category={category} count={count} onClick={() => browse(category.slug)} />)}
          {looping && items.map(({ category, count }) => <Circle key={"copy-" + category.id} copy category={category} count={count} onClick={() => browse(category.slug)} />)}
        </div>
      </div>
      {looping && <button type="button" className="catArrow next" aria-label="Next categories" onClick={() => step(1)}>›</button>}
    </div>
  );
}
