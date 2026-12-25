import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ProductGallery from "@/components/shop/ProductGallery";
import ProductBuyBox from "@/components/shop/ProductBuyBox";
import ProductReviews from "@/components/shop/ProductReviews";
import { ProductRow, RecentlyViewed, TrackView } from "@/components/sections/HomeSections";
import { getProduct, getProductReviews, getRelatedProducts, getSizeChart, getStoreSettings } from "@/lib/catalog";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { product } = await getProduct(params.product);
  if (!product) return { title: "Product not found | Kalpaman Fashion" };
  // The product's SEO title and description from the admin, when filled in.
  const title = product.seoTitle || `${product.title} | Kalpaman Fashion`;
  const description = product.seoDescription || product.description.slice(0, 160) || `${product.title} from Kalpaman Fashion.`;
  return { title, description, alternates: { canonical: product.href },
    openGraph: { title, description, images: product.img.startsWith("http") ? [product.img] : undefined } };
}

/** Product facts for Google: price, stock and rating can show in search results. */
function structuredData(product, reviews) {
  const prices = product.variants.map((v) => v.price).filter(Boolean);
  const data = {
    "@context": "https://schema.org", "@type": "Product", name: product.title, description: product.description || undefined,
    image: product.images.map((i) => i.url).filter((u) => u.startsWith("http")), sku: product.designNo || undefined,
    brand: { "@type": "Brand", name: "Kalpaman Fashion" }, category: product.category,
  };
  if (prices.length) data.offers = { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: Math.min(...prices), highPrice: Math.max(...prices),
    availability: product.variants.some((v) => v.inStock) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" };
  if (reviews.count > 0) data.aggregateRating = { "@type": "AggregateRating", ratingValue: reviews.average, reviewCount: reviews.count };
  // "<" is escaped so text from the admin can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function ProductPage({ params }) {
  const { product, error } = await getProduct(params.product);
  if (error) throw new Error(error);
  if (!product) notFound();
  // Old links, or a product moved to another category, still reach it at its current address.
  if (params.category !== product.categoryPath) permanentRedirect(product.href);

  const [relatedProducts, reviews, settings, sizeChart] = await Promise.all([
    getRelatedProducts(product.id), getProductReviews(product.id), getStoreSettings(), getSizeChart(product.id),
  ]);
  const shop = { freeShippingAbove: settings.freeShippingAbove, shippingFee: settings.shippingFee, codEnabled: settings.codEnabled,
    codFee: settings.codFee, returnWindowDays: settings.returnWindowDays };

  return (
    <main className="product-page pdPage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(product, reviews) }} />
      <div className="product-breadcrumbs" role="navigation" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link href="/collections">All styles</Link>
        <span aria-hidden="true">›</span>
        <Link href={`/collections/${product.categoryPath}`}>{product.category}</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{product.title}</span>
      </div>
      <section className="pdMain">
        <ProductGallery images={product.images} title={product.title} badge={product.badge} />
        <ProductBuyBox product={product} settings={shop} rating={{ average: reviews.average, count: reviews.count }} sizeChart={sizeChart} />
      </section>
      <ProductReviews productId={product.id} reviews={reviews} />
      <ProductRow id="related-title" eyebrow="You may also like" title={<>More {product.category}</>}
        list={relatedProducts} action={{ href: `/collections/${product.categoryPath}`, label: "View all" }} />
      <RecentlyViewed exclude={product.id} />
      <TrackView id={product.id} />
    </main>
  );
}
