/** /robots.txt: search engines may index the shop, but not carts, checkout or accounts. */
export default function robots() {
  const base = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/checkout", "/account", "/forgot-password", "/reset-password"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
