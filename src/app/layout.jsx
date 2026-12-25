import { Allura, Cinzel, Jost, Marcellus } from "next/font/google";
import "@/styles/globals.css";
import "@/styles/shop.css";
import "@/styles/kalpaman.css";
import ScrollProgress from "@/components/layout/ScrollProgress";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackToTop from "@/components/layout/BackToTop";
import SiteAnimations from "@/components/layout/SiteAnimations";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Toaster from "@/components/ui/Toaster";
import { getBanners, getCategories, getProducts, getStoreSettings } from "@/lib/catalog";
import { categoriesInUse } from "@/lib/categories";

// Roman capitals like the logo for headings, the logo's script for accents, a clean sans for reading.
const body = Jost({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
const serif = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-serif", display: "swap" });
// The name beside the logo: small capitals with a tall first and last letter, as in the logo.
const logo = Cinzel({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-logo", display: "swap" });
const script = Allura({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });

const DEFAULT_TITLE = "Kalpaman Fashion Private Limited | Ladies Dresses & Sarees";
const DEFAULT_DESCRIPTION = "Kalpaman Fashion Private Limited. Silk sarees, designer dresses, festive wear, lehengas and anarkalis.";

/** Title and description for search engines: editable in the admin (Settings → Homepage SEO). */
export async function generateMetadata() {
  const [settings, banners] = await Promise.all([getStoreSettings(), getBanners("homepage")]);
  const title = settings.seoTitle || DEFAULT_TITLE;
  // Link previews (WhatsApp, Facebook): the first homepage banner from the admin, or the logo.
  const preview = banners[0]?.image || "/images/kalpaman-logo.png";
  const description = settings.seoDescription || DEFAULT_DESCRIPTION;
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title, description, openGraph: { title, description, images: [preview] },
  };
}

export const viewport = { themeColor: "#42030d", width: "device-width", initialScale: 1, viewportFit: "cover" };

// Catalog data comes from the backend and is refreshed at most once a minute.
export const revalidate = 60;

// Hides animated elements until GSAP has set them up, so they do not flash on first paint.
// Skipped for visitors who prefer reduced motion; always undone after 4 seconds as a safety net.
// Also skips the opening screen before it paints for visitors who have already seen it this session.
const firstPaint = `var d=document.documentElement;try{if(sessionStorage.getItem("kalpamanIntroSeen"))d.classList.add("intro-seen")}catch(e){}if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("js-anim");setTimeout(function(){d.classList.remove("js-anim")},4000)}`;

export default async function RootLayout({ children }) {
  const [{ categories, error: categoryError }, { products, error: productError }, settings] =
    await Promise.all([getCategories(), getProducts(), getStoreSettings()]);
  return (
    <html lang="en" className={`${body.variable} ${serif.variable} ${script.variable} ${logo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: firstPaint }} />
      </head>
      <body>
        <ScrollProgress />
        <SiteAnimations />
        <AnnouncementBar settings={settings} />
        <Navbar categories={categories} products={products} catalogError={productError || categoryError}>
        {children}
        <Footer categories={categoriesInUse(categories, products)} settings={settings} /></Navbar>
        <BackToTop />
        <Toaster />
      </body>
    </html>
  );
}
