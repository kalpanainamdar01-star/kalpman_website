import Link from "next/link";
import { notFound } from "next/navigation";
import PageIntro from "@/components/ui/PageIntro";
import { api } from "@/lib/api";
import { getStoreSettings } from "@/lib/catalog";
import { site } from "@/data/site";
import { POLICY_UPDATED, POLICY_UPDATED_HI, policySections } from "@/data/policies";
import PolicyLanguage from "@/components/ui/PolicyLanguage";

export const revalidate = 60;

// Each policy can be written in the admin as an information page under any of these slugs.
const POLICIES = {
  privacy: { hi: "गोपनीयता नीति", title: "Privacy Policy", eyebrow: "How we look after your details", slugs: ["privacy", "privacy-policy"] },
  terms: { hi: "नियम और शर्तें", title: "Terms & Conditions", eyebrow: "Shopping with us", slugs: ["terms", "terms-of-use", "terms-and-conditions"] },
  shipping: { hi: "शिपिंग नीति", title: "Shipping Policy", eyebrow: "Getting your order to you", slugs: ["shipping", "shipping-policy", "delivery"] },
  returns: { hi: "रिफ़ंड और रिटर्न नीति", title: "Refund & Returns", eyebrow: "If something isn't right", slugs: ["returns", "return-policy", "returns-policy", "refund-policy", "exchange-policy"] },
};

/** The first published admin page for this policy, if there is one. */
async function adminPage(policy) {
  for (const slug of policy.slugs) {
    const result = await api(`/pages/${slug}`);
    if (result.ok && result.data) return result.data;
  }
  return null;
}

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const policy = POLICIES[params.slug];
  return policy ? { title: `${policy.title} | Kalpaman Fashion`, alternates: { canonical: `/policies/${params.slug}` } } : {};
}

export default async function PolicyPage({ params }) {
  const policy = POLICIES[params.slug];
  if (!policy) notFound();
  const [page, settings] = await Promise.all([adminPage(policy), getStoreSettings()]);
  const body = typeof page?.content?.body === "string" ? page.content.body : "";
  const details = {
    name: settings.name || site.name, legalName: site.legalName, address: settings.address || site.address,
    email: settings.email || site.email, phone: settings.phone || site.phone, settingsLoaded: settings.loaded,
    returnWindowDays: settings.returnWindowDays, freeShippingAbove: settings.freeShippingAbove, shippingFee: settings.shippingFee,
    codEnabled: settings.codEnabled, codFee: settings.codFee, onlinePaymentEnabled: settings.onlinePaymentEnabled,
  };
  // Text written in the admin wins (English only): plain text, a blank line starts a new paragraph. Never rendered as HTML.
  const adminSections = body ? [{ text: body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) }] : null;
  const updated = page?.updatedAt ? new Date(page.updatedAt) : null;

  return (
    <main>
      <PageIntro eyebrow="Policies" title={page?.title || policy.title} description={policy.eyebrow} />
      <div className="policyWrap">
        <aside className="policyNav" aria-label="Policies">
          {Object.entries(POLICIES).map(([key, p]) => (
            <Link key={key} href={`/policies/${key}`} aria-current={key === params.slug ? "page" : undefined}>{p.title}</Link>
          ))}
          <Link href="/contact">Contact us</Link>
        </aside>
        <article className="policy">
          {adminSections ? <>
            {updated && <p className="policyDate">Last updated {updated.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>}
            <Sections list={adminSections} />
          </> : (
            <PolicyLanguage
              en={<><p className="policyDate">Last updated {POLICY_UPDATED}</p><Sections list={policySections(params.slug, details, "en")} /></>}
              hi={<><h2 className="policyHiTitle">{policy.hi}</h2><p className="policyDate">अंतिम अपडेट: {POLICY_UPDATED_HI}</p><Sections list={policySections(params.slug, details, "hi")} />
                <p className="policyNote">यह हिन्दी अनुवाद आपकी सुविधा के लिए है। किसी भी अंतर की स्थिति में अंग्रेज़ी संस्करण मान्य होगा।</p></>}
            />
          )}
        </article>
      </div>
    </main>
  );
}

function Sections({ list }) {
  return list.map((s, i) => (
    <div key={i} className="policyBlock">
      {s.heading && <h2>{s.heading}</h2>}
      {s.text?.map((t, j) => <p key={j}>{t}</p>)}
      {s.list && <ul>{s.list.map((t, j) => <li key={j}>{t}</li>)}</ul>}
    </div>
  ));
}
