import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import Img from "@/components/ui/ProductImage";
import { site } from "@/data/site";

/** The three parts of the Kalpaman story: the store, the designs, and retail and wholesale (a real product photo). */
export function storyRows() {
  return [
    {
      eyebrow: "Our store",
      title: "House of Designer Ethnic Wear",
      short: "Manufacturer, wholesaler and retailer of Punjabi suits, gowns and ethnic wear. Visit our store at Talab Tillo, Jammu, and see every design in person.",
      text: `${site.legalName} is a manufacturer, wholesaler and retailer of Punjabi suits, gowns and ethnic wear. Visit our store at Talab Tillo, Jammu, to see every design in person, or shop the full collection online.`,
      photo: { src: "/images/home-2-shop-front.jpg", alt: "The Kalpaman Fashion store front in Talab Tillo, Jammu", width: 1200, height: 1200 },
    },
    {
      eyebrow: "Our craft",
      title: "Made by Us, Finished by Hand",
      short: "Lehengas, gowns and embroidered sets with zari, sequin and thread work, made in our own workshop and checked piece by piece.",
      text: "Every lehenga, gown and embroidered set is made in our own workshop. Zari, sequin and thread work is finished by hand, and each piece is checked for fabric, fit and finish before it reaches the rail.",
      photo: { src: "/images/home-3-boutique.jpg", alt: "Embroidered lehengas and gowns on a rail at Kalpaman", width: 1200, height: 1200 },
    },
    {
      eyebrow: "Retail & wholesale",
      title: "Where Elegance Meets Royalty",
      short: "Kurta sets, anarkalis and festive gowns for every occasion. Single pieces for you, wholesale prices for your boutique, delivered across India.",
      text: "From easy kurta sets to embroidered anarkalis and flowing festive gowns, there is a look for every occasion. Shop a single piece for yourself, or stock your boutique at wholesale prices. We deliver across India, and our team is happy to help with sizes, colours and quantities.",
      photo: { src: "/images/home-1-collection.jpg", alt: "Models wearing Kalpaman kurta sets, anarkalis and gowns", width: 1200, height: 1200 },
      links: [{ href: "/visit", label: "Visit the store" }, { href: "/bulk-order", label: "Place a bulk order" }],
    },
  ];
}

/**
 * The Kalpaman story: a photo on one side and a short heading and paragraph on the other, alternating sides,
 * on a soft blush background. The store and collection photos live in /public/images; the third photo is a
 * real product from the catalogue. `compact` is the homepage version: smaller photos, one sentence each,
 * and a link to the full story on the about page.
 */
export function KalpamanStory({ products = [], compact = false }) {
  const rows = storyRows(products);

  return (
    <section className={"kStory" + (compact ? " compact" : "")} aria-label="The Kalpaman story">
      {compact && <Reveal className="kStoryHead" y={20}>
        <p className="kStoryEyebrow">Our story</p>
        <h2>About Kalpaman Fashion</h2>
        <span className="kStoryRule" aria-hidden />
      </Reveal>}
      {rows.map((row, i) => {
        const Photo = row.photo.product ? Img : Image;
        return (
          <div key={row.title} className={"kStoryRow" + (i % 2 ? " flip" : "")}>
            <Reveal className="kStoryPhoto">
              <Photo src={row.photo.src} alt={row.photo.alt} width={row.photo.width} height={row.photo.height}
                sizes={compact ? "(max-width: 800px) 80vw, 30vw" : "(max-width: 800px) 88vw, 40vw"} priority={!compact && i === 0} />
            </Reveal>
            <Reveal className="kStoryCopy" delay={0.15} y={24}>
              <p className="kStoryEyebrow">{row.eyebrow}</p>
              {compact ? <h3>{row.title}</h3> : <h2>{row.title}</h2>}
              <span className="kStoryRule" aria-hidden />
              <p>{compact ? row.short : row.text}</p>
              {row.links && <div className="kStoryLinks">{row.links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</div>}
            </Reveal>
          </div>
        );
      })}
      {compact && <Reveal className="kStoryMore" y={16}><Link href="/about">Read our full story <span aria-hidden>→</span></Link></Reveal>}
    </section>
  );
}


const story = [
  { title: "Our mission", text: "To make beautifully finished ethnic wear easy to find and easy to buy, with honest prices, clear sizes and help whenever you need it." },
  { title: "Our vision", text: "A wardrobe for every celebration: from a simple office kurta to a wedding lehenga, chosen with the same care and quality." },
  { title: "Our values", text: "Respect for craft, fabrics that feel good to wear, and a shopping experience that keeps its promises from order to delivery." },
];

/** Mission, vision and values. */
export function OurStory() {
  return (
    <section className="why">
      <SectionHeading title="Our story" lead="Kalpaman Fashion began with a simple idea: festive and everyday ethnic wear should look special and feel effortless." />
      <div className="grid">
        {story.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.1}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** What shoppers can expect; numbers follow Admin › Settings. */
export function ShoppingPromise({ settings = {} }) {
  const items = [
    settings.onlinePaymentReady && { title: "Secure online payment", text: "UPI, cards, net banking and wallets through a secure payment gateway." },
    { title: settings.returnWindowDays ? `${settings.returnWindowDays}-day returns` : "Easy returns", text: "Request a return from My orders if something is not right." },
    { title: "Track every order", text: "Follow your order from confirmation to delivery and download your invoice any time." },
    { title: "Help when you need it", text: "Call, WhatsApp or send an enquiry about sizes, colours or your order." },
  ].filter(Boolean);
  return (
    <section className="why">
      <SectionHeading title="Shopping with us" lead="What you can expect every time you order from Kalpaman Fashion." />
      <div className="grid">
        {items.map((s, i) => (
          <Reveal key={s.title} delay={(i % 3) * 0.1}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
