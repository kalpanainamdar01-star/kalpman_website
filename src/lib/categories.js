/**
 * Top-level categories that have at least one product, directly or in a sub-category, so the
 * menus never offer an empty "0 styles" page. If products could not be loaded, all are kept.
 */
export function categoriesInUse(categories, products) {
  const top = categories.filter((c) => !c.parentId);
  if (!products.length) return top;
  return top.filter((c) => {
    const slugs = new Set([c.slug, ...categories.filter((child) => child.parentId === c.id).map((child) => child.slug)]);
    return products.some((p) => slugs.has(p.categorySlug));
  });
}

/**
 * Web address name for a category, made from the name shoppers see:
 * "Sarees" → "sarees", "Co-ord Sets" → "co-ord-sets", "Tops & Bottoms" → "tops-and-bottoms".
 * Falls back to the admin slug when the name has no letters or digits.
 */
export function categoryPath(name, slug = "") {
  const path = String(name || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return path || slug || "all";
}

/** The category a page address points to: by its name-based path, or by its old admin slug. */
export function categoryFromPath(categories, path) {
  return categories.find((c) => c.path === path) || categories.find((c) => c.slug === path) || null;
}
