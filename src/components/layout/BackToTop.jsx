"use client";
import { useEffect, useRef, useState } from "react";

const toTop = () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
};

const Arrow = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

/**
 * Round floating button that appears after the shopper scrolls down. Its gold ring fills as the
 * page is read and the arrow keeps gently rising; clicking glides back to the top.
 */
export default function BackToTop() {
  const [show, setShow] = useState(false);
  const ring = useRef(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      setShow(window.scrollY > 500);
      // Over the footer, kalpaman.css hides the WhatsApp and Call buttons so they never cover its text.
      const footer = document.querySelector("footer");
      document.documentElement.toggleAttribute("data-at-footer", !!footer && footer.getBoundingClientRect().top < window.innerHeight - 160);
      if (ring.current) ring.current.style.strokeDashoffset = String(100 - progress * 100);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <button type="button" className={"toTop" + (show ? " show" : "")} onClick={toTop} aria-label="Back to top" tabIndex={show ? 0 : -1}>
      <svg className="toTopRing" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="16" pathLength="100" />
        <circle ref={ring} cx="18" cy="18" r="16" pathLength="100" />
      </svg>
      <span className="toTopArrow"><Arrow /></span>
    </button>
  );
}
