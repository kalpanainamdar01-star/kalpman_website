import { notFound } from "next/navigation";
import { InvoiceView } from "@/components/account/Orders";

export const metadata = { title: "Invoice | Kalpaman Fashion", robots: { index: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function InvoicePage({ params }) {
  if (!UUID.test(params.id)) notFound();
  return <InvoiceView id={params.id} />;
}
