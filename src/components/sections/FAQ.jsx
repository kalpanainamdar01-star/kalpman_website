import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";

const questionsFor = (settings = {}) => [
  {
    question: "What styles are available?",
    answer: (
      <>
        Sarees, kurtis, co-ord sets, suit sets, dresses, lehengas and festive wear.{" "}
        <Link href="/collections">Explore the collections</Link>.
      </>
    ),
  },
  {
    question: "How do I choose my size?",
    answer: (
      <>
        Each product page lists the sizes available. If you are unsure, send us your measurements through the{" "}
        <Link href="/contact">contact page</Link> and we will suggest the right size.
      </>
    ),
  },
  {
    question: "Which payment options can I use?",
    answer: (
      <>
        {settings.codEnabled !== false ? "Cash on delivery is available" : "Payment is taken at checkout"}
        {settings.onlinePaymentReady ? ", and you can also pay online by UPI, card, net banking or wallet." : "."}
      </>
    ),
  },
  {
    question: "How do I track my order?",
    answer: (
      <>
        Log in and open <Link href="/account/orders">My orders</Link> to see your order status, tracking and invoice.
      </>
    ),
  },
  {
    question: "Can I return or exchange an item?",
    answer: (
      <>
        {settings.returnWindowDays ? `Yes, within ${settings.returnWindowDays} days of delivery. ` : "Yes. "}
        Request a return from My orders. Read the <Link href="/policies/returns">returns policy</Link> for details.
      </>
    ),
  },
  {
    question: "Do you welcome wholesale enquiries?",
    answer: (
      <>
        Yes, we welcome boutique and wholesale enquiries. Share the styles and quantities you need through our{" "}
        <Link href="/contact">enquiry form</Link>.
      </>
    ),
  },
  {
    question: "Can I visit in person?",
    answer: (
      <>
        Yes. Visit our <Link href="/contact">Contact page</Link> for location details, hours, and directions.
      </>
    ),
  },
];

export default function FAQ({ settings }) {
  const questions = questionsFor(settings);
  return (
    <section className="faq" id="faq">
      <SectionHeading
        title="Frequently asked questions"
        lead="Quick answers about our collections, orders, and visiting us."
      />
      <div className="faq-list">
        {questions.map(({ question, answer }) => (
          <details className="faq-item" key={question}>
            <summary>
              <span>{question}</span>
              <span className="faq-toggle" aria-hidden="true">+</span>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
