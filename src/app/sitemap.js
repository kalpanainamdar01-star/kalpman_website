import { getCategories, getProducts } from "@/lib/catalog";

export const revalidate = 3600;

/** /sitemap.xml: every page, category and product, so Google can find new styles. */
export default async function sitemap() {
  const base = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const [{ categories }, { products }] = await Promise.all([getCategories(), getProducts()]);
  const now = new Date();
  const pages = ["", "/collections", "/lookbook", "/bulk-order", "/about", "/contact", "/visit",
    "/policies/privacy", "/policies/terms", "/policies/shipping", "/policies/returns"];
  return [
    ...pages.map((p) => ({ url: base + p, lastModified: now, changeFrequency: p ? "monthly" : "daily", priority: p ? 0.5 : 1 })),
    ...categories.map((c) => ({ url: `${base}/collections/${c.path}`, lastModified: now, changeFrequency: "daily", priority: 0.8 })),
    ...(products || []).map((p) => ({ url: base + p.href, lastModified: now, changeFrequency: "weekly", priority: 0.7 })),
  ];
}
