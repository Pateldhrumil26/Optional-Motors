import { GlobalAccordion } from '@/components/ui';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const FALLBACK_FAQ_ITEMS = [
  {
    id: 'faq-cct',
    question: 'What is 3CCT lighting and can I adjust the color temperature?',
    answer:
      '3CCT luminaires let you switch seamlessly between Warm White (3000K), Neutral White (4000K), and Crisp Daylight (6000K) using your standard wall switch or included remote dimmer to suit any mood or time of day.',
  },
  {
    id: 'faq-shipping',
    question: 'How are crystal chandeliers and glass fixtures packed for pan-India shipping?',
    answer:
      'Every Saturn Light fixture is packed in custom high-density foam molds inside reinforced crates and dispatched within 24–48 hours. Orders above ₹2,999 receive complimentary insured shipping with full 48-hour transit damage replacement.',
  },
  {
    id: 'faq-warranty',
    question: 'What warranty and installation support comes with Saturn Light fixtures?',
    answer:
      'All integrated LED chandeliers, pendant lights, 48V magnetic track modules, COB downlights, and IP65 outdoor lights carry a 1-to-2 year warranty on LED chips and drivers, along with direct phone guidance for your electrician.',
  },
];

export function FaqSection() {
  const storeSettings = useStorefrontStore((s) => s.storeSettings);
  const items =
    storeSettings?.faqs && storeSettings.faqs.length > 0
      ? storeSettings.faqs
      : FALLBACK_FAQ_ITEMS;

  return (
    <section className="section faq-section" id="faq">
      <div className="container">
        <div className="section-header section-header--center" data-reveal="">
          <span className="section-tag">Lighting Concierge</span>
          <h2 className="section-title">
            Frequently Asked <strong>Questions</strong>
          </h2>
        </div>

        <div data-reveal="">
          <GlobalAccordion items={items} />
        </div>
      </div>
    </section>
  );
}
