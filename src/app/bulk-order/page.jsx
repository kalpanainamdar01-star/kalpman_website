import BulkOrder from "@/components/sections/BulkOrder";
import PageIntro from "@/components/ui/PageIntro";

export const metadata = {
  title: "Bulk order | Kalpaman Fashion",
  description: "Order sarees and ladies dresses in bulk from Kalpaman Fashion, Jammu. Pick designs and quantities by size and get wholesale prices.",
};

export default function BulkOrderPage() {
  return (
    <main className="bulkPage">
      <PageIntro
        eyebrow="For shops, boutiques and resellers"
        title="Bulk order"
        description="Pick the designs you want, enter quantities for each size and send the list. We reply with wholesale prices and delivery time."
      />
      <BulkOrder />
    </main>
  );
}
