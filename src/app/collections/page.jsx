import { notFound, permanentRedirect } from "next/navigation";
import { Catalog } from "@/components/layout/Navbar";
import { CollectionView } from "@/components/shop/CollectionView";
import { getCategories, getCollection } from "@/lib/catalog";
import { categoryFromPath } from "@/lib/categories";

export const revalidate = 60;

export async function generateMetadata({ searchParams }) {
  const slug = typeof searchParams.collection === "string" ? searchParams.collection : "";
  const collection = slug ? await getCollection(slug.slice(0, 160)) : null;
  return collection
    ? { title: `${collection.name} | Kalpaman Fashion`, description: collection.description.slice(0, 160) || undefined }
    : { title: "Collections | Kalpaman Fashion" };
}

/** All styles with filters; ?collection=slug shows one curated collection from the admin instead. */
export default async function CollectionsPage({ searchParams }) {
  const pick = (value) => (typeof value === "string" ? value.slice(0, 160) : "");
  // Old links such as /collections?category=saree now open the category's own page.
  const categoryParam = pick(searchParams.category);
  if (categoryParam && categoryParam !== "all") {
    const { categories } = await getCategories();
    const category = categoryFromPath(categories, categoryParam);
    if (category) {
      const rest = new URLSearchParams();
      if (pick(searchParams.q)) rest.set("q", pick(searchParams.q));
      if (pick(searchParams.occasion)) rest.set("occasion", pick(searchParams.occasion));
      permanentRedirect(`/collections/${category.path}${rest.size ? "?" + rest : ""}`);
    }
  }
  const slug = pick(searchParams.collection);
  if (slug) {
    const collection = await getCollection(slug);
    if (!collection) notFound();
    return <CollectionView collection={collection} />;
  }
  return <Catalog initialCategory="all" initialQuery={pick(searchParams.q)} initialOccasion={pick(searchParams.occasion)} />;
}
