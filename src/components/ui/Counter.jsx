"use client";
import { useRef } from "react";
import { gsap, motionOK, useGSAP } from "@/lib/motion";

/** Counts from 0 to `to` when scrolled into view. The final number is in the HTML for search engines. */
export default function Counter({ to }) {
  const ref = useRef(null);
  useGSAP(() => {
    const el = ref.current;
    if (!motionOK()) return;
    const count = { value: 0 };
    el.textContent = "0";
    gsap.to(count, {
      value: to,
      duration: 2,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 95%", once: true },
      onUpdate: () => { el.textContent = String(Math.round(count.value)); },
    });
  }, { dependencies: [to] });
  return <b ref={ref}>{to}</b>;
}
