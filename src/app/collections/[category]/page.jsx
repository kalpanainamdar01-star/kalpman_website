import { notFound, permanentRedirect } from "next/navigation";
import { Catalog } from "@/components/layout/Navbar";
import { getCategories } from "@/lib/catalog";
import { categoryFromPath } from "@/lib/categories";

export const revalidate = 60;

const pick = (value) => (typeof value === "string" ? value.slice(0, 160) : "");

async function findCategory(path) {
  const { categories } = await getCategories();
  return categoryFromPath(categories, path);
}

export async function generateMetadata({ params }) {
  const category = await findCategory(params.category);
  if (!category) return { title: "Collection not found | Kalpaman Fashion" };
  const title = `${category.name} | Kalpaman Fashion`;
  const description = category.description.slice(0, 160) || `Shop ${category.name.toLowerCase()} at Kalpaman Fashion: prices, sizes and colours, with easy returns.`;
  return { title, description, alternates: { canonical: `/collections/${category.path}` }, openGraph: { title, description } };
}

/**
 * One page per category, named after it: /collections/sarees, /collections/kurtis, /collections/co-ord-sets…
 * Sub-categories have their own pages too (/collections/short-kurtis). Filters and sorting work on each.
 */
export default async function CategoryPage({ params, searchParams }) {
  if (params.category === "all") permanentRedirect("/collections");
  const category = await findCategory(params.category);
  if (!category) notFound();
  // Old addresses that used the admin slug (/collections/saree) move to the name-based one (/collections/sarees).
  if (params.category !== category.path) {
    const query = new URLSearchParams(Object.entries(searchParams).filter(([, v]) => typeof v === "string")).toString();
    permanentRedirect(`/collections/${category.path}${query ? "?" + query : ""}`);
  }
  return <Catalog initialCategory={category.slug} initialQuery={pick(searchParams.q)} initialOccasion={pick(searchParams.occasion)} />;
}
