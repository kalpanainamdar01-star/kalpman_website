"use client";
import { useEffect, useRef, useState } from "react";

const SHOW_MS = 3600;
const ICONS = {
  success: <path d="M5 12.5l4.2 4.2L19 7" />,
  error: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.5v.01" /></>,
};

/** Shows the messages sent with toast() from "@/lib/toast": top-right on computers, top-centre on phones. */
export default function Toaster() {
  const [list, setList] = useState([]);
  const nextId = useRef(0);
  const box = useRef(null);
  const lastId = list.length ? list[list.length - 1].id : 0;
  // Shown as a popover so a new message sits above any open window (login, bag), not under its dark backdrop.
  useEffect(() => {
    const el = box.current;
    if (!el?.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (lastId) el.showPopover();
  }, [lastId]);
  useEffect(() => {
    const onToast = (event) => {
      const id = ++nextId.current;
      const { message, type } = event.detail;
      // The same message twice in a row is shown once.
      setList((l) => [...l.filter((t) => t.message !== message).slice(-2), { id, message, type: ICONS[type] ? type : "info" }]);
      setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), SHOW_MS);
    };
    window.addEventListener("kalpaman:toast", onToast);
    return () => window.removeEventListener("kalpaman:toast", onToast);
  }, []);
  const close = (id) => setList((l) => l.filter((t) => t.id !== id));
  useEffect(() => { if (!list.length && box.current?.matches?.(":popover-open")) box.current.hidePopover(); }, [list.length]);
  return (
    <div ref={box} popover="manual" className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={"toast toast-" + t.type}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[t.type]}</svg>
          <span>{t.message}</span>
          <button type="button" aria-label="Close message" onClick={() => close(t.id)}>×</button>
          <i style={{ animationDuration: SHOW_MS + "ms" }} />
        </div>
      ))}
    </div>
  );
}
