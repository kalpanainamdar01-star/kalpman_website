"use client";
// Shared GSAP setup for the site's animations.
//
// First paint: a tiny script in the layout adds `js-anim` to <html>, and CSS hides every
// [data-anim] element while it is there, so nothing flashes before GSAP takes over.
// SiteAnimations removes the class once the page is interactive (and the script removes it
// after 4 seconds regardless), so content can never stay hidden if a script fails to load.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

export const EASE = "power3.out";

/** False when the visitor has asked their device for reduced motion. */
export const motionOK = () =>
  typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Once an element is in place, its CSS (hover lifts, transitions, opacity) applies again.
const HANDBACK = "opacity,visibility,transform,transition";

/**
 * Fades and lifts elements into place. CSS transitions are paused while GSAP moves them,
 * because a CSS `transition: transform` would otherwise smear every animation frame.
 */
export function enter(targets, { y = 30, ...vars } = {}) {
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y, transition: "none" },
    { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE, clearProps: HANDBACK, ...vars },
  );
}

/** Reveals a group (cards, grid items) a few at a time as each one scrolls into view. */
export function batchEnter(targets, { y = 40, stagger = 0.08, start = "top 92%", duration = 0.8 } = {}) {
  const items = gsap.utils.toArray(targets);
  if (!items.length) return;
  gsap.set(items, { autoAlpha: 0, y, transition: "none" });
  ScrollTrigger.batch(items, {
    start,
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { autoAlpha: 1, y: 0, duration, ease: EASE, stagger, overwrite: true, clearProps: HANDBACK }),
  });
}
