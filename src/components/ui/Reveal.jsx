"use client";
import { useRef } from "react";
import { enter, motionOK, useGSAP } from "@/lib/motion";

/** Fades and slides content up when it scrolls into view (GSAP ScrollTrigger). */
export default function Reveal({ as: Tag = "div", children, className = "", delay = 0, y = 40, ...rest }) {
  const ref = useRef(null);
  useGSAP(() => {
    if (!motionOK()) return;
    enter(ref.current, {
      y,
      delay,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: ref.current, start: "top 92%", once: true },
    });
  });
  return (
    <Tag ref={ref} className={className} data-anim="" {...rest}>
      {children}
    </Tag>
  );
}
