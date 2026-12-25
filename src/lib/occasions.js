/**
 * "Shop by occasion". A product belongs to an occasion when its Occasion field names it; until that
 * field is filled in the admin, its badge, name, description and category are used as hints.
 */
export const OCCASIONS = [
  {
    key: "wedding", name: "Wedding", line: "Bridal & ceremony",
    words: ["wedding", "bridal", "bride", "sangeet", "reception", "haldi", "mehendi"],
    categories: ["lehenga"],
  },
  {
    key: "party", name: "Party", line: "Evenings & cocktails",
    words: ["party", "cocktail", "evening", "sequin", "glam"],
    categories: ["gowns", "fashion-dresses", "one-piece"],
  },
  {
    key: "festive", name: "Festive", line: "Diwali, Eid & pujas",
    words: ["festive", "festival", "diwali", "navratri", "eid", "puja", "pooja", "zardozi", "banarasi"],
    categories: ["suit-sets", "saree", "regular-sarees"],
  },
  {
    key: "casual", name: "Casual", line: "Everyday & office",
    words: ["casual", "daily", "everyday", "office", "work wear", "workwear"],
    categories: ["short-kurtis", "long-kurtis", "co-ord-sets"],
  },
];

export const occasionByKey = (key) => OCCASIONS.find((o) => o.key === key) || null;

export function matchesOccasion(product, key) {
  const occasion = occasionByKey(key);
  if (!occasion) return true;
  const stated = (product.details?.Occasion || "").toLowerCase();
  if (stated) return stated.includes(occasion.key) || occasion.words.some((w) => stated.includes(w));
  const text = [product.badge, product.title, product.description].join(" ").toLowerCase();
  return occasion.words.some((w) => text.includes(w)) || occasion.categories.includes(product.categorySlug);
}
