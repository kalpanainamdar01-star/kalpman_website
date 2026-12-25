"use client";
import { useRef } from "react";
import Link from "next/link";
import ProductCard from "@/components/shop/ProductCard";
import { useShop } from "@/lib/shop-context";
import { batchEnter, motionOK, useGSAP } from "@/lib/motion";

/** One curated collection from the admin: its name, description and products. */
export function CollectionView({ collection }) {
  const { products } = useShop();
  const root = useRef(null);
  // Use the shop's copy of each product where there is one, so wishlist and cart state match.
  const byId = new Map(products.map((p) => [p.id, p]));
  const list = collection.products.map((p) => byId.get(p.id) || p);
  useGSAP(() => { if (motionOK()) batchEnter(".shopGrid > article", { y: 48, stagger: 0.07 }); }, { scope: root });
  return (
    <main className="shop" ref={root}>
      <div id="collections" className="shopTitle">
        <h2>{collection.name}</h2>
        <span>{list.length} {list.length === 1 ? "style" : "styles"}</span>
        <Link href="/collections" className="collectionAll">All styles</Link>
      </div>
      {collection.description && <p className="collectionIntro">{collection.description}</p>}
      {!list.length && <p>New styles are coming to this collection soon.</p>}
      <div className="shopGrid">{list.map((p, i) => <ProductCard key={p.id} item={p} priority={i < 4} />)}</div>
    </main>
  );
}
