import { OrdersList } from "@/components/account/Orders";
import { getStoreSettings } from "@/lib/catalog";

export const metadata = { title: "My orders | Kalpaman Fashion", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  return <OrdersList settings={await getStoreSettings()} />;
}
