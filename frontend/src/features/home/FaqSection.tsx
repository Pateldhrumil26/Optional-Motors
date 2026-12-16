import { GlobalAccordion } from '@/components/ui';

const FAQ_ITEMS = [
  {
    id: 'faq-compat',
    question: 'Are Optional Motors accessories compatible with my car model?',
    answer:
      'Most electronics, tire inflators, and ambient lighting kits feature universal 12V/USB fitment. For model-specific items like LED bulb sockets (H7/H11) or floor mats, our support team can verify your exact trim before dispatch.',
  },
  {
    id: 'faq-shipping',
    question: 'How long does shipping take and when is delivery free?',
    answer:
      'Orders are dispatched within 24 hours from our Ahmedabad warehouse and typically arrive in 2–5 business days across India. Orders of ₹2,999 or more qualify for free shipping.',
  },
  {
    id: 'faq-warranty',
    question: 'What warranty is included on lighting and car electronics?',
    answer:
      'All LED headlight kits, dash cams, and CarPlay infotainment displays include a 1-year replacement warranty against manufacturing defects.',
  },
];

export function FaqSection() {
  return (
    <section className="section faq-section" id="faq">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-tag">Quick Answers</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
          </div>
        </div>

        <GlobalAccordion items={FAQ_ITEMS} />
      </div>
    </section>
  );
}
