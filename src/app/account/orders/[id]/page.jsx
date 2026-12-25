import { notFound } from "next/navigation";
import { OrderDetail } from "@/components/account/Orders";
import { getStoreSettings } from "@/lib/catalog";

export const metadata = { title: "Order details | Kalpaman Fashion", robots: { index: false } };
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrderPage({ params }) {
  if (!UUID.test(params.id)) notFound();
  return <OrderDetail id={params.id} settings={await getStoreSettings()} />;
}
