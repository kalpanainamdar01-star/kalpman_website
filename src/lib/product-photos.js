// Picks real product photos from the live catalogue for sections that need pictures but no particular product
// (about page, contact page, wholesale band, built-in banner). Nothing here points at fixed files in /public.

const PLACEHOLDER = "/images/kalpaman-logo";

/**
 * Up to `count` products that have a photo, taking one category at a time so sarees, dresses and gowns mix.
 * `match` keeps only products whose category or title contains one of the words (for a saree photo, say);
 * when nothing matches, any product is used.
 */
export function pickPhotos(products = [], count = 1, match = []) {
  const withPhoto = products.filter((p) => p.img && !p.img.startsWith(PLACEHOLDER));
  const words = match.map((w) => w.toLowerCase());
  const matching = words.length
    ? withPhoto.filter((p) => words.some((w) => `${p.category} ${p.title}`.toLowerCase().includes(w)))
    : withPhoto;
  const pool = matching.length >= count ? matching : [...matching, ...withPhoto.filter((p) => !matching.includes(p))];

  const groups = new Map();
  for (const p of pool) {
    if (!groups.has(p.categorySlug)) groups.set(p.categorySlug, []);
    groups.get(p.categorySlug).push(p);
  }
  const lists = [...groups.values()];
  const picks = [];
  for (let round = 0; picks.length < count && lists.some((l) => l[round]); round++)
    for (const list of lists) if (list[round] && picks.length < count) picks.push(list[round]);
  return picks;
}
