"use client";
import { useState } from "react";
import Img from "@/components/ui/ProductImage";
import { pickPhotos } from "@/lib/product-photos";
import Reveal from "@/components/ui/Reveal";
import { site } from "@/data/site";
import { useShop } from "@/components/layout/Navbar";
import SectionHeading from "@/components/ui/SectionHeading";
import { cleanInput, nameError, phoneError, toPhone } from "@/lib/validation";

export default function Enquiry({ showContactDetails = false, simple = false, details = {} }) {
  const [error, setError] = useState("");
  const shop = useShop();
  const categories = shop?.topCategories ?? [];
  // A real product photo beside the form; with no products it is left out.
  const photo = pickPhotos(shop?.products ?? [], 1, ["embroider", "anarkali", "saree"])[0];
  // Contact details from the admin settings, falling back to src/data/site.js.
  const info = {
    address: details.address || site.address,
    phone: details.phone || site.phone,
    email: details.email || site.email,
    hours: details.hours || site.hours,
    whatsapp: (details.whatsapp || site.whatsapp || "").replace(/\D/g, ""),
    directions: details.directions || site.mapsUrl,
  };
  const phoneLink = `tel:${info.phone.replace(/[^\d+]/g, "")}`;

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const phone = toPhone(f.get("phone"));
    const problem = nameError(name) || phoneError(phone);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    const form = e.currentTarget;
    try {
      const response = await fetch("/api/shop", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "Enquiry", name, phone, message: [f.get("category"), f.get("message")].filter(Boolean).join(" - ") || "General enquiry" }),
      });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || "");
      form.reset();
      setError("Thank you. Your enquiry has been saved.");
    } catch (problem) {
      setError(problem.message || "Unable to save your enquiry. Check your details and try again.");
    }
  }

  return (
    <section className={`en${showContactDetails ? " en-contact" : ""}${simple ? " en-simple" : ""}`} id="enquiry">
      {showContactDetails ? (
        <Reveal className="contact-details">
          <SectionHeading title="Contact details" lead="Reach out to us about sarees, dresses, or festive collections." />
          <dl className="contact-details-list">
            <div>
              <dt>Address</dt>
              <dd>{info.address}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd><a href={phoneLink}>{info.phone}</a></dd>
            </div>
            {info.whatsapp && <div>
              <dt>WhatsApp</dt>
              <dd><a href={`https://wa.me/${info.whatsapp}`} target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a></dd>
            </div>}
            <div>
              <dt>Email</dt>
              <dd><a href={`mailto:${info.email}`}>{info.email}</a></dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>{info.hours}</dd>
            </div>
          </dl>
          <a className="contact-directions" href={info.directions} target="_blank" rel="noopener noreferrer">Get directions →</a>
        </Reveal>
      ) : simple || !photo ? null : (
        <Reveal className="fm">
          <div className="ep">
            <Img className="il" src={photo.img} alt={photo.alt || photo.title} width={720} height={664} />
          </div>
        </Reveal>
      )}
      <Reveal delay={0.15}>
        <SectionHeading title="Send an enquiry" lead="Tell us what you are looking for." />
        <form onSubmit={onSubmit} onInput={(e) => { const warning = cleanInput(e.target); if (warning || error) setError(warning); }} noValidate>
          <label>Your name<input name="name" placeholder="Enter your name" required maxLength={60} autoComplete="name" /></label>
          <label>Mobile number<input name="phone" type="tel" inputMode="numeric" placeholder="10-digit mobile number" required autoComplete="tel-national" /></label>
          <label>Interested in
            <select name="category">
              {categories.map((c) => <option key={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Message<textarea name="message" rows={3} placeholder="Quantity, colours, delivery city" /></label>
          <button className="btn f" type="submit">Send enquiry</button>
          <p className="er" role="alert">{error}</p>
        </form>
      </Reveal>
    </section>
  );
}
