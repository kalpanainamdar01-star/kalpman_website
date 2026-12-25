"use client";
import Link from "next/link";
import Img from "@/components/ui/ProductImage";
import { useShop } from "@/lib/shop-context";

const PHOTOS = 3;

/**
 * Desktop mega menu under the category bar: the hovered category's sub-categories,
 * a link to everything in it, and photos of its newest styles.
 */
export default function MegaMenu({ slug, onClose }) {
  const { categories, products, scope, categoryName, categoryHref } = useShop();
  if (!slug) return null;
  const parent = categories.find((c) => c.slug === slug);
  const inScope = slug === "all" ? null : scope(slug);
  const items = products.filter((p) => !inScope || inScope.includes(p.categorySlug));
  const children = parent ? categories.filter((c) => c.parentId === parent.id && products.some((p) => p.categorySlug === c.slug)) : [];
  const photos = items.filter((p) => !p.img.startsWith("/images/kalpaman-logo")).slice(0, PHOTOS);
  const name = slug === "all" ? "All styles" : categoryName(slug);
  const link = categoryHref(slug);

  return (
    <div className="megaMenu" onMouseLeave={onClose}>
      <div className="megaInner">
        <div className="megaLinks">
          <p className="megaTitle">{name}</p>
          <Link href={link} onClick={onClose}>Shop all {name.toLowerCase()} <span>({items.length})</span></Link>
          {children.map((c) => <Link key={c.slug} href={categoryHref(c.slug)} onClick={onClose}>{c.name}</Link>)}
          <Link href="/collections" onClick={onClose} className="megaNew">New arrivals</Link>
        </div>
        <div className="megaPhotos">
          {photos.map((p) => (
            <Link key={p.id} href={p.href} onClick={onClose} className="megaPhoto">
              <Img src={p.img} alt={p.alt} fill sizes="220px" />
              <span><small>{p.category}</small>{p.title}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
