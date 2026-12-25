import { api } from "@/lib/api";
import { categoryPath } from "@/lib/categories";

const PLACEHOLDER = "/images/kalpaman-logo.png";
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatRupees = (value) => rupees.format(Number(value));

/** Lowest selling price, its "was" price and the saving, for the price row on product cards. */
function pricing(variants) {
  const priced = variants.filter((v) => Number.isFinite(v.price) && v.price > 0);
  if (!priced.length) return { value: null, compareAt: null, discount: 0 };
  const lowest = priced.reduce((a, b) => (b.price < a.price ? b : a));
  const compareAt = lowest.compareAtPrice && lowest.compareAtPrice > lowest.price ? lowest.compareAtPrice : null;
  return { value: lowest.price, compareAt, discount: compareAt ? Math.round((1 - lowest.price / compareAt) * 100) : 0 };
}

function priceLabel(variants) {
  const prices = variants.map((v) => Number(v.price)).filter((p) => Number.isFinite(p) && p > 0);
  if (!prices.length) return "Price on request";
  const lowest = Math.min(...prices);
  return (prices.some((p) => p !== lowest) ? "From " : "") + formatRupees(lowest);
}

/** Turns an API product into the shape the storefront components use. */
export function normalizeProduct(product) {
  const images = (product.images || []).map((image) => ({
    url: image.url,
    alt: image.alt || product.name,
  }));
  const categorySlug = product.category?.slug || "all";
  const categoryUrl = product.category ? categoryPath(product.category.name, categorySlug) : "all";
  const variants = (product.variants || []).map((v) => ({
    id: v.id,
    size: v.size,
    colour: v.colour,
    price: Number(v.price),
    compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
    inStock: v.inStock,
    onlyLeft: v.onlyLeft,
  }));
  return {
    id: product.id,
    slug: product.slug,
    title: product.name,
    description: product.description || "",
    badge: product.badge || "",
    category: product.category?.name || "All styles",
    categorySlug,
    img: images[0]?.url || PLACEHOLDER,
    hoverImg: images[1]?.url || null,
    alt: images[0]?.alt || product.name,
    images: images.length ? images : [{ url: PLACEHOLDER, alt: product.name }],
    price: priceLabel(variants),
    pricing: pricing(variants),
    colours: [...new Set(variants.map((v) => v.colour).filter(Boolean))],
    variants,
    seoTitle: product.metaTitle || "",
    seoDescription: product.metaDescription || "",
    details: {
      Fabric: product.fabric, Design: product.design, Work: product.work, Pattern: product.pattern,
      Fit: product.fit, Neck: product.neck, Sleeve: product.sleeve, Occasion: product.occasion,
      Care: product.care, Origin: product.origin, "Design no.": product.designNo,
    },
    categoryPath: categoryUrl,
    designNo: product.designNo || "",
    returnEligible: product.returnEligible !== false,
    href: `/collections/${categoryUrl}/${product.slug}`,
  };
}

export async function getCategories() {
  const result = await api("/categories?limit=100");
  if (!result.ok) return { categories: [], error: result.message || "Categories could not be loaded." };
  const categories = result.data.map((c) => ({
    id: c.id, name: c.name, slug: c.slug, path: categoryPath(c.name, c.slug), description: c.description || "", image: c.imageUrl || null, parentId: c.parentId,
  }));
  return { categories, error: "" };
}

/** Every published product, read page by page (the API returns at most 100 at a time). */
export async function getProducts() {
  const products = [];
  for (let page = 1; page <= 20; page++) {
    const result = await api(`/products?limit=100&page=${page}`);
    if (!result.ok) return { products: products.map(normalizeProduct), error: result.message || "Products could not be loaded." };
    products.push(...result.data);
    if (result.data.length < 100 || products.length >= (result.meta?.total ?? 0)) break;
  }
  return { products: products.map(normalizeProduct), error: "" };
}

export async function getProduct(slug) {
  const result = await api(`/products/${encodeURIComponent(slug)}`);
  if (result.status === 404) return { product: null, error: "" };
  if (!result.ok || !result.data) return { product: null, error: result.message || "This product could not be loaded." };
  return { product: normalizeProduct(result.data), error: "" };
}

export async function getRelatedProducts(id) {
  const result = await api(`/products/${id}/related?limit=8`);
  return result.ok ? result.data.map(normalizeProduct) : [];
}

/**
 * Banner links written for the shop's other storefront (/shop, /shop?category=x, /products/slug)
 * are pointed at this site's pages. Anything else must be a site path or an http(s) link.
 */
export function storeLink(link) {
  if (!link) return "";
  if (/^https?:\/\//i.test(link)) return link;
  if (!/^\/(?!\/)/.test(link)) return ""; // blocks javascript: and other schemes
  const url = new URL(link, "http://site.local");
  const [, section, slug] = url.pathname.split("/");
  const params = new URLSearchParams();
  if (section === "shop" || section === "category" || section === "categories") {
    const category = url.searchParams.get("category") || slug;
    const search = url.searchParams.get("q") || url.searchParams.get("search");
    if (category) params.set("category", category);
    if (search) params.set("q", search);
    return "/collections" + (params.size ? "?" + params : "");
  }
  if ((section === "products" || section === "product") && slug) return "/collections/all/" + slug;
  return link;
}

/** Published banners for a placement, ready for the homepage hero. */
export async function getBanners(placement = "homepage") {
  const result = await api(`/banners?placement=${encodeURIComponent(placement)}`);
  if (!result.ok) return [];
  return result.data.map((b) => ({
    id: b.id,
    image: b.desktopImage,
    mobileImage: b.mobileImage || null,
    title: b.title || "",
    subtitle: b.subtitle || "",
    ctaLabel: b.ctaLabel || "",
    ctaLink: storeLink(b.ctaLink),
  }));
}

const paiseToRupees = (paise) => (Number.isFinite(Number(paise)) ? Math.round(Number(paise) / 100) : 0);
const setting = (value) => (typeof value === "string" ? value.trim() : value);

/** Store details and checkout rules from the admin settings. Empty values stay empty, so callers can fall back. */
export async function getStoreSettings() {
  const result = await api("/settings/public");
  const s = result.ok && result.data ? result.data : {};
  return {
    name: setting(s["store.name"]) || "",
    tagline: setting(s["store.tagline"]) || "",
    email: setting(s["store.supportEmail"]) || "",
    phone: setting(s["store.supportPhone"]) || "",
    whatsapp: setting(s["store.whatsapp"]) || "",
    address: setting(s["store.address"]) || "",
    hours: setting(s["store.hours"]) || "",
    mapUrl: /^https?:\/\//i.test(s["store.mapUrl"] || "") ? s["store.mapUrl"].trim() : "",
    announcement: setting(s["store.announcement"]) || "",
    instagramUrl: /^https?:\/\//i.test(s["store.instagramUrl"] || "") ? s["store.instagramUrl"].trim() : "",
    facebookUrl: /^https?:\/\//i.test(s["store.facebookUrl"] || "") ? s["store.facebookUrl"].trim() : "",
    returnWindowDays: Number(s["store.returnWindowDays"]) || 0,
    seoTitle: setting(s["store.seoTitle"]) || "",
    seoDescription: setting(s["store.seoDescription"]) || "",
    shippingFee: paiseToRupees(s["checkout.shippingFeePaise"]),
    freeShippingAbove: paiseToRupees(s["checkout.freeShippingAbovePaise"]),
    codEnabled: s["checkout.codEnabled"] !== false,
    onlinePaymentEnabled: s["checkout.onlinePaymentEnabled"] !== false,
    // Online payment is offered only when it is switched on and the payment keys are set up.
    onlinePaymentReady: s["checkout.onlinePaymentEnabled"] !== false && s["checkout.razorpayReady"] === true,
    codFee: paiseToRupees(s["checkout.codFeePaise"]),
    codMaxOrder: paiseToRupees(s["checkout.codMaxOrderPaise"]),
    minOrder: paiseToRupees(s["checkout.minOrderPaise"]),
    taxPercent: Number(s["checkout.taxPercent"]) || 0,
    loaded: result.ok,
  };
}

/** Products ranked by units sold in completed orders: [{ productId, unitsSold }], best first. */
export async function getBestsellerRanking(limit = 12) {
  const result = await api(`/products/bestsellers?limit=${limit}`);
  return result.ok && Array.isArray(result.data) ? result.data : [];
}

/** Approved customer reviews with written feedback, for the homepage. */
export async function getReviews(limit = 9) {
  const result = await api(`/reviews?limit=${limit}`);
  if (!result.ok || !Array.isArray(result.data)) return [];
  return result.data.map((r) => ({
    id: r.id,
    rating: Math.max(1, Math.min(5, Number(r.rating) || 5)),
    title: r.title || "",
    body: r.body || "",
    author: r.author || "Customer",
    date: r.createdAt,
    product: r.product
      ? {
          name: r.product.name,
          href: `/collections/${r.product.categorySlug || "all"}/${r.product.slug}`,
          image: r.product.image?.url || PLACEHOLDER,
        }
      : null,
  }));
}

/** Active curated collections (e.g. "Wedding Edit"), in the admin's order. */
export async function getCollections() {
  const result = await api("/collections?limit=50");
  if (!result.ok || !Array.isArray(result.data)) return [];
  return result.data.map((c) => ({ id: c.id, slug: c.slug, name: c.name, description: c.description || "", image: c.imageUrl || null }));
}

/** One collection with its products, or null when it does not exist or is switched off. */
export async function getCollection(slug) {
  if (!slug) return null;
  const result = await api(`/collections/${encodeURIComponent(slug)}`);
  if (!result.ok || !result.data) return null;
  const c = result.data;
  return {
    id: c.id, slug: c.slug, name: c.name, description: c.description || "", image: c.imageUrl || null,
    products: (c.products || []).map(normalizeProduct),
  };
}

/** Homepage blocks arranged in the admin (enabled ones only, in display order). Empty = default layout. */
export async function getHomeSections() {
  const result = await api("/home");
  if (!result.ok || !Array.isArray(result.data?.sections)) return [];
  return result.data.sections.map((s) => ({
    key: s.key, title: s.title || "", subtitle: s.subtitle || "", content: s.content || {},
  }));
}

/** Approved reviews of one product, newest first, with the average rating. Empty when there are none or the API is down. */
export async function getProductReviews(id) {
  const result = await api(`/products/${id}/reviews`);
  const d = result.ok && result.data ? result.data : {};
  return {
    items: (d.items || []).map((r) => ({ id: r.id, rating: r.rating, title: r.title || "", body: r.body || "", author: r.author || "Customer", date: r.createdAt })),
    average: d.averageRating || 0,
    count: d.count || 0,
  };
}

/**
 * The size chart saved in the backend for this product (or its category), as columns and rows, or null.
 * Rows may be saved as objects ({ size: "M", bust: 36 }) or as arrays (["M", 36]).
 */
export async function getSizeChart(id) {
  const result = await api(`/products/${id}/size-chart`);
  const chart = result.ok ? result.data : null;
  const rows = Array.isArray(chart?.rows) ? chart.rows : [];
  if (!rows.length) return null;
  const label = (k) => String(k).replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  if (Array.isArray(rows[0])) return { unit: chart.unit || "cm", columns: rows[0].map(String), rows: rows.slice(1) };
  if (typeof rows[0] !== "object") return null;
  const keys = Object.keys(rows[0]);
  return { unit: chart.unit || "cm", columns: keys.map(label), rows: rows.map((r) => keys.map((k) => r[k] ?? "")) };
}
