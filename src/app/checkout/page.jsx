import Checkout from "@/components/shop/Checkout";
import { getStoreSettings } from "@/lib/catalog";

export const metadata = { title: "Checkout | Kalpaman Fashion", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await getStoreSettings();
  return <Checkout settings={settings} />;
}
