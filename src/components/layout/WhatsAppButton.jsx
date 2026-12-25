import { site } from "@/data/site";

/** Floating WhatsApp and Call buttons. Numbers come from Admin › Settings, falling back to src/data/site.js. */
export default function WhatsAppButton({ settings = {} }) {
  const whatsapp = (settings.whatsapp || site.whatsapp || "").replace(/\D/g, "");
  const phone = (settings.phone || site.phone || "").replace(/[^\d+]/g, "");
  if (!whatsapp && !phone) return null;
  return (
    <div className="floatContact">
      {whatsapp && (
        <a className="floatWa" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
          <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
            <path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4Z" />
          </svg>
          <span>WhatsApp</span>
        </a>
      )}
      {phone && (
        <a className="floatCall" href={`tel:${phone}`} aria-label={`Call us on ${settings.phone || site.phone}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2" />
          </svg>
          <span>Call us</span>
        </a>
      )}
    </div>
  );
}
