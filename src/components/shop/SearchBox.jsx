"use client";
import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Img from "@/components/ui/ProductImage";
import { useShop } from "@/lib/shop-context";

const MAX_PRODUCTS = 6;

function SearchIcon() {
  return <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none"><path d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6" /></svg>;
}

/** Words a product can be found by: name, category, colours, fabric, badge, occasion. */
const haystack = (p) => [p.title, p.category, p.colours.join(" "), p.details?.Fabric, p.details?.Occasion, p.badge, p.description].join(" ").toLowerCase();

/** Header search with suggestions while typing: matching categories and products with photo and price. */
export default function SearchBox() {
  const { products, topCategories, query, setQuery, browse, categoryHref } = useShop();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef(null);
  const router = useRouter();
  const listId = useId();

  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const ready = query.trim().length >= 2;
  const productHits = ready ? products.filter((p) => words.every((w) => haystack(p).includes(w))).slice(0, MAX_PRODUCTS) : [];
  const categoryHits = ready ? topCategories.filter((c) => words.some((w) => c.name.toLowerCase().includes(w))).slice(0, 3) : [];
  const options = [
    ...categoryHits.map((c) => ({ id: "c-" + c.slug, href: categoryHref(c.slug) })),
    ...productHits.map((p) => ({ id: "p-" + p.id, href: p.href })),
  ];
  const showing = open && ready;

  function submit(event) {
    event.preventDefault();
    if (active >= 0 && options[active]) router.push(options[active].href);
    else browse("all", query);
    setOpen(false);
  }
  function keys(event) {
    if (!showing) return;
    if (event.key === "ArrowDown") { event.preventDefault(); setActive((i) => Math.min(i + 1, options.length - 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive((i) => Math.max(i - 1, -1)); }
    else if (event.key === "Escape") setOpen(false);
  }
  const pick = () => { setOpen(false); setActive(-1); };
  let index = -1;

  return (
    <form role="search" ref={box} className="searchBox" onSubmit={submit}
      onBlur={(e) => { if (!box.current.contains(e.relatedTarget)) setOpen(false); }}>
      <input aria-label="Search products" type="search" placeholder="Search sarees, dresses, colours…" value={query} autoComplete="off"
        role="combobox" aria-expanded={showing} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={active >= 0 && options[active] ? listId + options[active].id : undefined}
        onFocus={() => setOpen(true)} onKeyDown={keys}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(-1); }} />
      <button aria-label="Search"><SearchIcon /></button>
      {showing && (
        <div className="searchSuggest" id={listId} role="listbox" aria-label="Suggestions">
          {!options.length && <p className="searchEmpty">No styles match “{query.trim()}”. Try a colour, fabric or category.</p>}
          {categoryHits.length > 0 && <p className="searchGroup">Categories</p>}
          {categoryHits.map((c) => {
            index++;
            const i = index;
            return <Link key={c.slug} id={listId + "c-" + c.slug} role="option" aria-selected={active === i} className="searchCat"
              href={categoryHref(c.slug)} onClick={pick}>{c.name} <span aria-hidden>→</span></Link>;
          })}
          {productHits.length > 0 && <p className="searchGroup">Products</p>}
          {productHits.map((p) => {
            index++;
            const i = index;
            return (
              <Link key={p.id} id={listId + "p-" + p.id} role="option" aria-selected={active === i} className="searchItem" href={p.href} onClick={pick}>
                <Img src={p.img} alt="" width={44} height={56} />
                <span><strong>{p.title}</strong><small>{p.category} · {p.price}</small></span>
              </Link>
            );
          })}
          {options.length > 0 && <button type="submit" className="searchAll" onClick={() => setActive(-1)}>See all results for “{query.trim()}” →</button>}
        </div>
      )}
    </form>
  );
}
