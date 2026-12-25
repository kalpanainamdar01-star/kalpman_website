import Lookbook from "@/components/sections/Lookbook";
import PageIntro from "@/components/ui/PageIntro";

export const metadata = {
  title: "Lookbook | Kalpaman Fashion",
  description: "Browse the Kalpaman Fashion lookbook for saree and occasion-wear inspiration.",
};

export default function LookbookPage() {
  return (
    <main className="lookbook-page">
      <PageIntro
        eyebrow="A study in detail"
        title="The Kalpaman Fashion lookbook"
        description="See the colours, craftsmanship, and silhouettes behind our latest styles."
      />
      <Lookbook />
    </main>
  );
}
