"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { batchEnter, EASE, gsap, motionOK, ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * Page-level GSAP animations that are not tied to one component: the product page entrance,
 * related products and the footer. Runs again after every page change.
 */
export default function SiteAnimations() {
  const pathname = usePathname();

  // Every component has set its starting state by now, so the first-paint hiding can go.
  useEffect(() => {
    document.documentElement.classList.remove("js-anim");
  }, []);

  // Scroll animations remember where they start. If the page changes height afterwards
  // (a category page first renders every product, then filters down to its own), those
  // positions go stale and an element below the new end of the page, such as the footer,
  // never appears. Recalculate whenever the page height settles at a new value.
  useEffect(() => {
    let timer;
    let height = document.documentElement.scrollHeight;
    const observer = new ResizeObserver(() => {
      const next = document.documentElement.scrollHeight;
      if (next === height) return;
      height = next;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    observer.observe(document.body);
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, []);

  useGSAP(() => {
    if (motionOK()) {
      if (document.querySelector(".product-page")) {
        gsap.timeline({ defaults: { ease: EASE } })
          .fromTo(".product-breadcrumbs", { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.5, clearProps: "opacity,visibility,transform" })
          .fromTo(".product-page-image",
            { autoAlpha: 0, clipPath: "inset(10% 10% 10% 10%)" },
            { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.out", clearProps: "opacity,visibility,clipPath" }, "<0.05")
          .fromTo(".product-page-image img", { scale: 1.12 }, { scale: 1, duration: 1.6, ease: "expo.out", clearProps: "transform" }, "<")
          .fromTo(".product-information > *",
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, clearProps: "opacity,visibility,transform" }, "<0.25");
        batchEnter(".product-related-section .collection-card", { stagger: 0.1 });
      }
      batchEnter("footer .fg > div", { y: 24, stagger: 0.1, start: "top 96%" });
    }
    // New page, new height: recalculate where every scroll animation starts.
    ScrollTrigger.refresh();
  }, { dependencies: [pathname], revertOnUpdate: true });

  return null;
}
