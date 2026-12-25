import About from "@/components/sections/About";
import WhyUs from "@/components/sections/WhyUs";
import Process from "@/components/sections/Process";
import FAQ from "@/components/sections/FAQ";
import { KalpamanStory, OurStory, ShoppingPromise } from "@/components/sections/AboutMore";
import { HomeCategories } from "@/components/layout/Navbar";
import PageIntro from "@/components/ui/PageIntro";
import { getCategories, getProducts, getStoreSettings } from "@/lib/catalog";

export const metadata = {
  title: "About | Kalpaman Fashion",
  description: "Our story, how we make our sarees, dresses and festive wear, and what to expect when you shop with Kalpaman Fashion.",
};

export default async function AboutPage() {
  const [settings, { products }, { categories }] = await Promise.all([getStoreSettings(), getProducts(), getCategories()]);
  return (
    <main>
      <PageIntro
        eyebrow="The story behind the style"
        title="About Kalpaman Fashion"
        description="Discover the sarees, dresses, and festive collections we create for life's special moments."
      />
      <KalpamanStory products={products} />
      <About products={products} categories={categories} />
      <OurStory />
      <Process />
      <WhyUs />
      <HomeCategories heading={{ title: "Explore our collections" }} />
      <ShoppingPromise settings={settings} />
      <FAQ settings={settings} />
    </main>
  );
}
