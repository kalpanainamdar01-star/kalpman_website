"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";

/** Thin gold bar across the top that fills as the page is scrolled. */
export default function ScrollProgress() {
  const ref = useRef(null);
  useGSAP(() => {
    const setScale = gsap.quickSetter(ref.current, "scaleX");
    setScale(0);
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => setScale(self.progress) });
  });
  return <div id="pg" ref={ref} aria-hidden="true" />;
}
