import { Catalog, HomeCategories, HomeHero } from "@/components/layout/Navbar";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import Intro from "@/components/sections/Intro";
import {
  Bestsellers, BrandAssurance, FeaturedCollections, FestiveBanner, ImageTextBlock, HomeStory, Inspiration, ProductGridBlock,
  RecentlyViewed, Reviews, ShopByOccasion, TextBlock, Trending, Wholesale,
} from "@/components/sections/HomeSections";
import {
  getBanners, getBestsellerRanking, getCollection, getCollections, getHomeSections, getReviews, getStoreSettings,
} from "@/lib/catalog";
import { site } from "@/data/site";

export const revalidate = 60;

/**
 * The built-in homepage sections, in their default order. In the admin (Homepage), a block whose key is
 * one of these names places that section: its display order moves it, "Show on homepage" hides it, and
 * its title and subtitle replace the built-in heading. For "new-arrivals" and "bestsellers", a product
 * grid with source "collection" shows the products picked in that collection instead of the automatic list.
 * Blocks with any other key are drawn from their type (banner slider, category grid, product grid,
 * image with text, text). With no blocks in the admin, the default order below is used.
 */
const DEFAULT_ORDER = [
  "hero", "categories", "festive", "new-arrivals", "story", "occasions", "wholesale", "bestsellers",
  "featured-collections", "trending", "recently-viewed", "assurance", "reviews", "instagram",
];

export default async function Home() {
  const [adminSections, settings] = await Promise.all([getHomeSections(), getStoreSettings()]);
  const blocks = adminSections.length
    ? [...adminSections]
    : DEFAULT_ORDER.map((key) => ({ key, title: "", subtitle: "", content: {} }));
  // "Our story" is not an admin block: when the admin's layout leaves it out, it goes after "New arrivals".
  if (!blocks.some((b) => b.key === "story")) {
    const after = blocks.findIndex((b) => b.key === "new-arrivals");
    blocks.splice(after >= 0 ? after + 1 : blocks.length, 0, { key: "story", title: "", subtitle: "", content: {} });
  }
  const has = (key) => blocks.some((b) => b.key === key);
  const pickedFrom = (key) => {
    const block = blocks.find((b) => b.key === key);
    return block?.content?.source === "collection" ? block.content.sourceSlug : "";
  };

  // Load only what the arranged sections need.
  const manualSlugs = { "new-arrivals": pickedFrom("new-arrivals"), bestsellers: pickedFrom("bestsellers") };
  const otherCollections = blocks
    .filter((b) => !DEFAULT_ORDER.includes(b.key) && b.content?.type === "productGrid" && b.content.source === "collection" && b.content.sourceSlug)
    .map((b) => b.content.sourceSlug);
  const sliderPlacements = blocks.filter((b) => !DEFAULT_ORDER.includes(b.key) && b.content?.type === "bannerSlider").map((b) => b.content.placement || "homepage");
  const collectionSlugs = [...new Set([manualSlugs["new-arrivals"], manualSlugs.bestsellers, ...otherCollections].filter(Boolean))];

  const [heroBanners, festiveBanners, ranking, reviews, collectionList, picked, sliders] = await Promise.all([
    has("hero") ? getBanners("homepage") : [],
    has("festive") ? getBanners("festive") : [],
    has("bestsellers") && !manualSlugs.bestsellers ? getBestsellerRanking(12) : [],
    has("reviews") ? getReviews(9) : [],
    has("featured-collections") ? getCollections() : [],
    Promise.all(collectionSlugs.map(getCollection)),
    Promise.all(sliderPlacements.map((placement) => getBanners(placement))),
  ]);
  const collectionBySlug = Object.fromEntries(picked.filter(Boolean).map((c) => [c.slug, c]));
  // Featured collections: every active collection except the ones feeding other sections.
  const featured = has("featured-collections")
    ? (await Promise.all(collectionList.filter((c) => !collectionSlugs.includes(c.slug)).slice(0, 6).map((c) => getCollection(c.slug)))).filter(Boolean)
    : [];
  const instagramUrl = settings.instagramUrl || (/^https?:/.test(site.social.instagram) ? site.social.instagram : "");
  const sliderFor = Object.fromEntries(sliderPlacements.map((placement, i) => [placement, sliders[i]]));

  const render = (block, i) => {
    const heading = { key: block.key, title: block.title, subtitle: block.subtitle };
    const key = block.key + i;
    switch (block.key) {
      case "hero": return <HomeHero key={key} banners={heroBanners} />;
      case "categories": return <HomeCategories key={key} heading={heading} />;
      case "new-arrivals": return <Catalog key={key} home heading={heading} items={collectionBySlug[manualSlugs["new-arrivals"]]?.products} />;
      case "bestsellers": return <Bestsellers key={key} ranking={ranking} heading={heading} items={collectionBySlug[manualSlugs.bestsellers]?.products} />;
      case "festive": return <FestiveBanner key={key} banner={festiveBanners[0]} heading={heading} />;
      case "featured-collections": return <FeaturedCollections key={key} collections={featured} heading={heading} />;
      case "story": return <HomeStory key={key} />;
      case "occasions": return <ShopByOccasion key={key} heading={heading} />;
      case "wholesale": return <Wholesale key={key} settings={settings} heading={heading} />;
      case "trending": return <Trending key={key} heading={heading} />;
      case "recently-viewed": return <RecentlyViewed key={key} heading={heading} />;
      case "assurance": return <BrandAssurance key={key} settings={settings} />;
      case "reviews": return <Reviews key={key} reviews={reviews} heading={heading} />;
      case "instagram": return <Inspiration key={key} instagramUrl={instagramUrl} heading={heading} />;
    }
    switch (block.content?.type) {
      case "bannerSlider": return <HomeHero key={key} banners={sliderFor[block.content.placement || "homepage"]} />;
      case "categoryGrid": return <HomeCategories key={key} heading={heading} />;
      case "productGrid": return <ProductGridBlock key={key} heading={heading} content={block.content}
        items={block.content.source === "collection" ? collectionBySlug[block.content.sourceSlug]?.products || [] : undefined} />;
      case "imageText": return <ImageTextBlock key={key} heading={heading} content={block.content} />;
      case "text": return <TextBlock key={key} heading={heading} content={block.content} />;
      default: return null;
    }
  };

  return (
    <main className="home">
      <Intro />
      {blocks.map(render)}
      <WhatsAppButton settings={settings} />
    </main>
  );
}
