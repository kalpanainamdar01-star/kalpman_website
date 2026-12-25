import Enquiry from "@/components/sections/Enquiry";
import PageIntro from "@/components/ui/PageIntro";
import Reveal from "@/components/ui/Reveal";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { getStoreSettings } from "@/lib/catalog";
import { site } from "@/data/site";

export const metadata = {
  title: "Contact | Kalpaman Fashion",
  description: "Contact Kalpaman Fashion about sarees, dresses, and festive wear. Address, phone, opening hours and map.",
};

/** Contact details come from Admin › Settings, falling back to src/data/site.js. */
export default async function ContactPage() {
  const s = await getStoreSettings();
  const address = s.address || site.address;
  // The map searches the area name: Google places the full street address in the wrong spot.
  const query = encodeURIComponent(site.mapQuery);
  const details = {
    address, phone: s.phone, email: s.email, hours: s.hours, whatsapp: s.whatsapp,
    directions: s.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${query}`,
  };
  return (
    <main>
      <PageIntro
        eyebrow="We'd love to hear from you"
        title="Contact us"
        description="Questions about our sarees, dresses, or festive wear? Get in touch or send us an enquiry."
      />
      <Enquiry showContactDetails details={details} />
      <section className="contact-map" id="visit" aria-label="Store location">
        <Reveal>
          <iframe
            className="map"
            title={`Map of ${address}`}
            src={`https://maps.google.com/maps?q=${query}&z=15&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </Reveal>
      </section>
      <WhatsAppButton settings={s} />
    </main>
  );
}
