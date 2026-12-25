import Image from "next/image";
import Link from "next/link";
import { site, navLinks } from "@/data/site";
import BrandName from "@/components/ui/BrandName";

const policies = [
  { href: "/policies/shipping", label: "Shipping Policy" },
  { href: "/policies/returns", label: "Refund & Returns" },
  { href: "/policies/privacy", label: "Privacy Policy" },
  { href: "/policies/terms", label: "Terms & Conditions" },
];

/** Contact details and social links come from the admin settings, falling back to src/data/site.js. */
export default function Footer({ categories = [], settings = {} }) {
  const email = settings.email || site.email;
  const phone = settings.phone || site.phone;
  const address = settings.address || site.address;
  const whatsapp = (settings.whatsapp || site.whatsapp).replace(/\D/g, "");
  const instagram = settings.instagramUrl || site.social.instagram;
  const facebook = settings.facebookUrl || site.social.facebook;
  const touch = [
    { label: "Phone", text: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}`, icon: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2" /> },
    { label: "Email", text: email, href: `mailto:${email}`, icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></> },
    { label: "Address", text: <>Kalpaman Fashion Pvt. Ltd.<br />{address}</>, more: <Link className="ftMap" href="/contact">Map &amp; directions →</Link>, icon: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></> },
    { label: "Hours", text: settings.hours || site.hours, icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></> },
  ];
  return (
    <footer>
      <div className="fg">
        <div>
          <div className="fl">
            <Image src="/images/kalpaman-logo.png" alt="Kalpaman Fashion Private Limited logo" width={132} height={132} />
            <BrandName />
          </div>
          <p>{settings.tagline || site.tagline}</p>
          <div className="so">
            <a href={instagram} aria-label="Instagram" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8z" />
              </svg>
            </a>
            <a href={`https://wa.me/${whatsapp}`} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.4 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-4.9a8.4 8.4 0 1 1 16.2-3.6Z" />
                <path d="M8.6 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.7c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.8 1.2 1.5 2 2 .3.2.5.2.7 0l.7-.8c.2-.2.4-.3.7-.2l1.6.8c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.4-1.1.6-1.8.4-1-.2-2.2-.8-3.5-2-1.1-1-2-2.3-2.2-3.2-.3-1 .1-1.9.4-2.3Z" />
              </svg>
            </a>
          </div>
        </div>
        <div>
          <h4>Shop</h4>
          <Link href="/collections">All styles</Link>
          {categories.slice(0, 5).map((c) => <Link key={c.id} href={`/collections/${c.path}`}>{c.name}</Link>)}
        </div>
        <div>
          <h4>Company</h4>
          {navLinks.filter((l) => l.href !== "/" && l.href !== "/collections").map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <Link href="/bulk-order">Bulk order</Link>
        </div>
        <div>
          <h4>Policies</h4>
          {policies.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </div>
        <div className="ftTouch">
          <h4>Get in touch</h4>
          <ul>
            {touch.map((t) => (
              <li key={t.label}>
                <span className="ftIcon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{t.icon}</svg>
                </span>
                <div>
                  <small>{t.label}</small>
                  {t.href ? <a href={t.href}>{t.text}</a> : <span>{t.text}</span>}
                  {t.more}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="fb">
        <span>© {new Date().getFullYear()} {site.legalName}. All rights reserved.</span>
        <div className="fbLinks" role="navigation" aria-label="Legal">
          <Link href="/policies/privacy">Privacy Policy</Link>
          <Link href="/policies/terms">Terms &amp; Conditions</Link>
          <Link href="/policies/shipping">Shipping Policy</Link>
          <Link href="/policies/returns">Refund &amp; Returns</Link>
        </div>
      </div>
    </footer>
  );
}
