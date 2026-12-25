import { permanentRedirect } from "next/navigation";

// Store location now lives on the contact page.
export default function VisitPage() {
  permanentRedirect("/contact");
}
