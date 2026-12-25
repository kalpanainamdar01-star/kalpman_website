import Reveal from "@/components/ui/Reveal";
import Counter from "@/components/ui/Counter";
import SectionHeading from "@/components/ui/SectionHeading";
import Img from "@/components/ui/ProductImage";
import { stats } from "@/data/collections";
import { site } from "@/data/site";
import { categoriesInUse } from "@/lib/categories";
import { pickPhotos } from "@/lib/product-photos";

const styles = (n) => `${n} ${n === 1 ? "style" : "styles"}`;

/** The about section: photos and categories come from the live catalogue (products and categories in the admin). */
export default function About({ products = [], categories = [] }) {
  const featuredStyles = pickPhotos(products, 3);
  // The three biggest top-level categories, counting their sub-categories' products.
  const top = categoriesInUse(categories, products).map((c) => {
    const slugs = new Set([c.slug, ...categories.filter((child) => child.parentId === c.id).map((child) => child.slug)]);
    return { ...c, count: products.filter((p) => slugs.has(p.categorySlug)).length };
  }).sort((a, b) => b.count - a.count).slice(0, 3);

  return (
    <section id="about" className="about">
      <Reveal className="about-copy">
        <SectionHeading
          title="Designed for every way you celebrate"
          lead="Sarees, dresses, and festive styles with a balance of traditional detail and modern wearability."
        />
        <Reveal as="p" className="about-intro" delay={0.2} y={18}>
          {site.legalName} brings together classic saree drapes, contemporary dresses, and richly detailed festive wear.
          From an understated cream saree to embroidered occasion sets, our collections give boutiques a considered
          choice for celebrations and everyday occasions.
        </Reveal>
        <div className="about-categories">
          {top.map((category, index) => (
            <Reveal as="article" key={category.id} delay={0.3 + index * 0.12} y={18}>
              <h3>{category.name}</h3>
              <p>{category.description || `${styles(category.count)} to explore.`}</p>
            </Reveal>
          ))}
        </div>
      </Reveal>
      {featuredStyles.length > 0 && <Reveal className="about-gallery" delay={0.1} role="group" aria-label="Photos from our collection">
        <figure className="about-gallery-main">
          <Img className="about-photo" src={featuredStyles[0].img} alt={featuredStyles[0].alt || featuredStyles[0].title} width={600} height={800} sizes="(max-width: 800px) 90vw, 35vw" />
        </figure>
        <div className="about-gallery-side">
          {featuredStyles.slice(1).map((style) => (
            <figure key={style.id}>
              <Img className="about-photo" src={style.img} alt={style.alt || style.title} width={600} height={800} sizes="(max-width: 800px) 44vw, 18vw" />
            </figure>
          ))}
        </div>
        <p className="about-gallery-caption">Tradition, styled for today</p>
      </Reveal>}
      <Reveal className="st" delay={0.2}>
        {stats.map((s) => (
          <div key={s.label}>
            <Counter to={s.to} />
            {s.label}
          </div>
        ))}
      </Reveal>
    </section>
  );
}
