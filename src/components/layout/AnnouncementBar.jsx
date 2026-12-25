"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { gsap, motionOK, useGSAP } from "@/lib/motion";
import { site } from "@/data/site";

const ICON = {
  phone: "M6.6 3h3l1.5 4.5-2.2 1.4a11 11 0 0 0 6.2 6.2l1.4-2.2L21 14.4v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3Z",
  mail: "M3 5h18v14H3Z M3 6l9 7 9-7",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z M17.3 6.7h.01",
  facebook: "M14 21v-8h2.7l.4-3H14V8.2c0-.9.3-1.5 1.6-1.5H17V4.1A19 19 0 0 0 14.6 4C12.3 4 11 5.4 11 7.9V10H8.4v3H11v8",
  whatsapp: "M20.4 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-4.9a8.4 8.4 0 1 1 16.2-3.6Z",
};
const Glyph = ({ name }) => <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[name]} /></svg>;

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const HOLD_SECONDS = 4.5;

/** Messages built from the store settings, so delivery and returns information is never out of date. */
function messagesFrom(settings) {
  const list = [];
  if (settings.announcement) list.push({ text: settings.announcement });
  list.push({ text: "New arrivals are here", link: "/collections", cta: "Shop now" });
  if (settings.freeShippingAbove > 0) list.push({ text: `Free delivery on orders above ${rupees.format(settings.freeShippingAbove)}` });
  else if (settings.loaded && settings.shippingFee === 0) list.push({ text: "Free delivery on every order" });
  if (settings.codEnabled) list.push({ text: "Cash on delivery available" });
  if (settings.returnWindowDays > 0) list.push({ text: `Easy ${settings.returnWindowDays}-day returns` });
  return list;
}

/** Thin bar above the header. Shows one message at a time and moves on every few seconds. */
export default function AnnouncementBar({ settings }) {
  const messages = messagesFrom(settings);
  const [index, setIndex] = useState(0);
  const bar = useRef(null);
  const paused = useRef(false);

  const { contextSafe } = useGSAP(() => {
    if (messages.length < 2 || !motionOK()) return;
    const timer = gsap.delayedCall(HOLD_SECONDS, function next() {
      if (!paused.current) {
        gsap.to(".announceText", {
          autoAlpha: 0, y: -10, duration: 0.35, ease: "power2.in",
          onComplete: () => setIndex((i) => (i + 1) % messages.length),
        });
      }
      timer.restart(true);
    });
  }, { scope: bar, dependencies: [messages.length] });

  // Each new message rises into place.
  useGSAP(() => {
    if (!motionOK()) return;
    gsap.fromTo(".announceText", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", clearProps: "opacity,visibility,transform" });
  }, { scope: bar, dependencies: [index] });

  const step = contextSafe((direction) => setIndex((i) => (i + direction + messages.length) % messages.length));
  const message = messages[index % messages.length];
  if (!message) return null;
  // Contact details and social links: the admin settings first, then src/data/site.js.
  const phone = settings.phone || site.phone;
  const email = settings.email || site.email;
  const whatsapp = (settings.whatsapp || site.whatsapp).replace(/\D/g, "");
  const instagram = settings.instagramUrl || site.social.instagram;
  const facebook = settings.facebookUrl || site.social.facebook;

  return (
    <div className="announce" ref={bar} role="region" aria-label="Store announcements"
      onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}
      onFocusCapture={() => { paused.current = true; }} onBlurCapture={() => { paused.current = false; }}>
      <div className="announceSide announceContact">
        <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} aria-label={`Call us on ${phone}`}><Glyph name="phone" /><span>{phone}</span></a>
        <a href={`mailto:${email}`} className="announceMail"><Glyph name="mail" /><span>{email}</span></a>
      </div>
      <div className="announceMid">
        {messages.length > 1 && <button type="button" className="announceArrow" aria-label="Previous announcement" onClick={() => step(-1)}>‹</button>}
        <p className="announceText" aria-live="polite">
          <span aria-hidden="true">✦</span>
          {message.text}
          {message.link && <Link href={message.link}>{message.cta}</Link>}
        </p>
        {messages.length > 1 && <button type="button" className="announceArrow" aria-label="Next announcement" onClick={() => step(1)}>›</button>}
      </div>
      <div className="announceSide announceSocial">
        <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Glyph name="instagram" /></a>
        <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Glyph name="facebook" /></a>
        <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><Glyph name="whatsapp" /></a>
      </div>
    </div>
  );
}
