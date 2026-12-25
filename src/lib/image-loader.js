/**
 * next/image loader. Cloudinary photos (products, categories, banners) are resized and converted by
 * Cloudinary itself (f_auto picks WebP/AVIF, w_ the width the page asks for), so this server never has
 * to process them: on a small server that work used up its memory and the photos failed to load.
 * Files in /public are served as they are.
 */
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

export default function imageLoader({ src, width, quality }) {
  const match = src.match(CLOUDINARY);
  if (match) return `${match[1]}f_auto,q_${quality || "auto"},c_limit,w_${width}/${match[2]}`;
  return src.startsWith("/") ? `${src}?w=${width}` : src;
}
