"use client";
// Filters and sorting for the collection pages (all styles, a category such as Sarees or Kurtis, search results).
// The options are built from the products on the page, so a filter only offers values that exist.
import { useEffect, useState } from "react";
import { swatch } from "@/lib/colours";

export const PRICE_BANDS = [
  { key: "u3", label: "Under ₹3,000", min: 0, max: 2999 },
  { key: "3-5", label: "₹3,000 – ₹5,000", min: 3000, max: 5000 },
  { key: "5-10", label: "₹5,000 – ₹10,000", min: 5001, max: 10000 },
  { key: "10+", label: "Above ₹10,000", min: 10001, max: Infinity },
];
const DISCOUNTS = [10, 20, 30];
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "Free Size"];
export const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "discount", label: "Biggest discount" },
  { key: "name", label: "Name: A to Z" },
];
export const EMPTY_FILTERS = { type: [], price: [], size: [], colour: [], fabric: [], discount: 0, inStock: false };

const priceOf = (p) => p.pricing?.value ?? null;
const variantsOf = (p, f) => (p.variants || []).filter((v) => !f.inStock || v.inStock);

/** Products that pass every filter; `skip` leaves one group out (used to count that group's options). */
export function applyFilters(list, f, skip = "") {
  return list.filter((p) => {
    if (skip !== "type" && f.type.length && !f.type.includes(p.category)) return false;
    if (skip !== "price" && f.price.length) {
      const price = priceOf(p);
      if (price === null || !f.price.some((k) => { const b = PRICE_BANDS.find((x) => x.key === k); return price >= b.min && price <= b.max; })) return false;
    }
    if (skip !== "fabric" && f.fabric.length && !f.fabric.includes(p.details?.Fabric)) return false;
    if (skip !== "discount" && f.discount && (p.pricing?.discount || 0) < f.discount) return false;
    if (f.inStock && skip !== "inStock" && !(p.variants || []).some((v) => v.inStock)) return false;
    const variants = variantsOf(p, f);
    if (skip !== "size" && f.size.length && !variants.some((v) => f.size.includes(v.size))) return false;
    if (skip !== "colour" && f.colour.length && !variants.some((v) => f.colour.includes(v.colour))) return false;
    return true;
  });
}

export function sortProducts(list, sort) {
  const out = [...list];
  const price = (p) => priceOf(p) ?? Infinity;
  if (sort === "price-asc") out.sort((a, b) => price(a) - price(b));
  else if (sort === "price-desc") out.sort((a, b) => (priceOf(b) ?? -1) - (priceOf(a) ?? -1));
  else if (sort === "discount") out.sort((a, b) => (b.pricing?.discount || 0) - (a.pricing?.discount || 0));
  else if (sort === "name") out.sort((a, b) => a.title.localeCompare(b.title));
  return out;
}

/** Every option for each filter group, with how many products it would show given the other filters. */
function facets(list, f) {
  const count = (group, test) => applyFilters(list, f, group).filter(test).length;
  const unique = (values) => [...new Set(values.filter(Boolean))];
  const types = unique(list.map((p) => p.category));
  const sizes = unique(list.flatMap((p) => p.variants.map((v) => v.size)))
    .sort((a, b) => (SIZE_ORDER.indexOf(a) + 1 || 99) - (SIZE_ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b));
  const colours = unique(list.flatMap((p) => p.variants.map((v) => v.colour))).sort();
  const fabrics = unique(list.map((p) => p.details?.Fabric)).sort();
  return {
    type: types.length > 1 ? types.map((t) => ({ value: t, label: t, count: count("type", (p) => p.category === t) })) : [],
    price: PRICE_BANDS.map((b) => ({ value: b.key, label: b.label, count: count("price", (p) => priceOf(p) !== null && priceOf(p) >= b.min && priceOf(p) <= b.max) }))
      .filter((o) => o.count || f.price.includes(o.value)),
    size: sizes.map((s) => ({ value: s, label: s, count: count("size", (p) => variantsOf(p, f).some((v) => v.size === s)) })),
    colour: colours.map((c) => ({ value: c, label: c, count: count("colour", (p) => variantsOf(p, f).some((v) => v.colour === c)) })),
    fabric: fabrics.map((x) => ({ value: x, label: x, count: count("fabric", (p) => p.details?.Fabric === x) })),
    discount: DISCOUNTS.map((d) => ({ value: d, label: `${d}% off or more`, count: count("discount", (p) => (p.pricing?.discount || 0) >= d) }))
      .filter((o) => o.count || f.discount === o.value),
  };
}

const GROUPS = [
  { key: "type", title: "Type" },
  { key: "price", title: "Price" },
  { key: "size", title: "Size" },
  { key: "colour", title: "Colour" },
  { key: "fabric", title: "Fabric" },
  { key: "discount", title: "Discount" },
];

/** Chips for the filters in use, each with its own remove button. */
export function activeChips(f) {
  const chips = [];
  for (const key of ["type", "size", "colour", "fabric"]) f[key].forEach((value) => chips.push({ key, value, label: value }));
  f.price.forEach((value) => chips.push({ key: "price", value, label: PRICE_BANDS.find((b) => b.key === value)?.label }));
  if (f.discount) chips.push({ key: "discount", value: f.discount, label: `${f.discount}%+ off` });
  if (f.inStock) chips.push({ key: "inStock", value: true, label: "In stock" });
  return chips;
}
export function removeChip(f, chip) {
  if (chip.key === "discount") return { ...f, discount: 0 };
  if (chip.key === "inStock") return { ...f, inStock: false };
  return { ...f, [chip.key]: f[chip.key].filter((v) => v !== chip.value) };
}

/**
 * The filter panel: a sidebar on large screens, a slide-up sheet on phones (`open`).
 * `list` is every product in the current category or search, before filtering.
 */
export function FilterPanel({ list, filters, setFilters, open, onClose, resultCount }) {
  const options = facets(list, filters);
  const toggle = (key, value) => setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));
  const used = activeChips(filters).length;

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.key === "Escape") onClose(); };
    document.documentElement.classList.add("filterOpen");
    window.addEventListener("keydown", close);
    return () => { document.documentElement.classList.remove("filterOpen"); window.removeEventListener("keydown", close); };
  }, [open]);

  return (
    <>
      {open && <div className="filterBackdrop" onClick={onClose} />}
      <aside className={"filterPanel" + (open ? " open" : "")} aria-label="Filters">
        <div className="filterHead">
          <strong>Filters{used > 0 && <span>{used}</span>}</strong>
          {used > 0 && <button type="button" className="filterClear" onClick={() => setFilters(EMPTY_FILTERS)}>Clear all</button>}
          <button type="button" className="filterClose" aria-label="Close filters" onClick={onClose}>×</button>
        </div>
        <div className="filterBody">
          <label className="filterStock">
            <span>In stock only</span>
            <input type="checkbox" role="switch" checked={filters.inStock} onChange={(e) => setFilters((f) => ({ ...f, inStock: e.target.checked }))} />
            <i aria-hidden="true" />
          </label>
          {GROUPS.map(({ key, title }) => options[key].length > 0 && (
            <FilterGroup key={key + (options[key].length > 6 ? "-long" : "")} title={title} startOpen={options[key].length <= 6} picked={key === "discount" ? (filters.discount ? 1 : 0) : filters[key].length}>
              {key === "size" ? (
                <div className="filterSizes">
                  {options.size.map((o) => (
                    <button type="button" key={o.value} aria-pressed={filters.size.includes(o.value)} disabled={!o.count && !filters.size.includes(o.value)}
                      onClick={() => toggle("size", o.value)}>{o.label}</button>
                  ))}
                </div>
              ) : key === "discount" ? options.discount.map((o) => (
                <label key={o.value} className="filterOption">
                  <input type="radio" name="discount" checked={filters.discount === o.value}
                    onChange={() => setFilters((f) => ({ ...f, discount: o.value }))} onClick={() => filters.discount === o.value && setFilters((f) => ({ ...f, discount: 0 }))} />
                  <span>{o.label}</span><small>{o.count}</small>
                </label>
              )) : options[key].map((o) => (
                <label key={o.value} className={"filterOption" + (!o.count && !filters[key].includes(o.value) ? " none" : "")}>
                  <input type="checkbox" checked={filters[key].includes(o.value)} onChange={() => toggle(key, o.value)} />
                  {key === "colour" && <i className="filterSwatch" style={{ background: swatch(o.value) }} aria-hidden="true" />}
                  <span>{o.label}</span><small>{o.count}</small>
                </label>
              ))}
            </FilterGroup>
          ))}
        </div>
        <div className="filterFoot">
          <button type="button" className="filterClearBig" onClick={() => setFilters(EMPTY_FILTERS)} disabled={!used}>Clear</button>
          <button type="button" className="filterApply" onClick={onClose}>Show {resultCount} {resultCount === 1 ? "style" : "styles"}</button>
        </div>
      </aside>
    </>
  );
}

function FilterGroup({ title, picked, startOpen = true, children }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="filterGroup">
      <button type="button" className="filterGroupHead" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {title}{picked > 0 && <span>{picked}</span>}<i aria-hidden="true" />
      </button>
      {open && <div className="filterGroupBody">{children}</div>}
    </div>
  );
}
