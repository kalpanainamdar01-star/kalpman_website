"use client";
import { useEffect, useState } from "react";

const KEY = "kalpamanPolicyLang";

/** English | हिन्दी switch for the policy pages. Both texts are in the page; this only shows one. */
export default function PolicyLanguage({ en, hi }) {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    const fromLink = new URLSearchParams(window.location.search).get("lang");
    const saved = fromLink === "hi" || fromLink === "en" ? fromLink : localStorage.getItem(KEY);
    if (saved === "hi") setLang("hi");
  }, []);
  function choose(next) {
    setLang(next);
    try { localStorage.setItem(KEY, next); } catch {}
  }
  return (
    <>
      <div className="policyLang" role="group" aria-label="Language / भाषा">
        <button type="button" aria-pressed={lang === "en"} onClick={() => choose("en")}>English</button>
        <button type="button" aria-pressed={lang === "hi"} onClick={() => choose("hi")} lang="hi">हिन्दी</button>
      </div>
      <div lang="en" hidden={lang !== "en"}>{en}</div>
      <div lang="hi" className="policyHi" hidden={lang !== "hi"}>{hi}</div>
    </>
  );
}
