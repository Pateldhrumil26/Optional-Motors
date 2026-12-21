import { LegalPage } from '@/modules/legal/legal.model';

const EFFECTIVE_DATE = new Date('2026-01-01T00:00:00.000Z');

const TERMS_HTML = `
<h2>1. Introduction</h2>
<p>Welcome to <strong>Saturn Light</strong>. These Terms &amp; Conditions govern your access to and use of our website, architectural &amp; decorative lighting fixtures, and concierge services. By accessing our platform or placing an order, you agree to be bound by these Terms in accordance with applicable Indian laws, including the Consumer Protection Act, 2019 and the Consumer Protection (E-Commerce) Rules, 2020.</p>

<h2>2. Company / Business Name</h2>
<p><strong>Saturn Light</strong> — Luxury Architectural &amp; Decorative Lighting Studio</p>

<h2>3. Registered Showroom &amp; Studio Address</h2>
<p>VISHALA ESTATE, 36, EAST)-1, nr. Sardar Patel Ring Road, Kathwada GIDC, Odhav Industrial Estate, Odhav, Kathwada, Ahmedabad, Gujarat 382415, India.</p>

<h2>4. Contact Email and Phone</h2>
<p>Email: <a href="mailto:support@saturnlight.com">support@saturnlight.com</a> | Phone: +91 97261 52534 (Mon–Sat, 10:00 AM – 8:00 PM IST).</p>

<h2>5. User Eligibility</h2>
<p>You must be at least 18 years of age and legally competent to enter into a binding contract under the Indian Contract Act, 1872 to register or purchase luminaires on Saturn Light.</p>

<h2>6. Account Registration and Security</h2>
<p>Customers must provide accurate registration information and verify their email via OTP. You are responsible for maintaining the confidentiality of your account credentials and all activities conducted under your account.</p>

<h2>7. Product Information and Availability</h2>
<p>We strive to display accurate photometric specifications, Kelvin color temperatures, dimensions, finishes, and images. Natural materials such as Spanish alabaster and mouth-blown glass exhibit unique organic veining, and product availability is subject to stock levels at dispatch.</p>

<h2>8. Pricing Policy</h2>
<p>All prices are listed in Indian Rupees (INR / ₹) and are subject to change without prior notice. Promotional discounts and offers apply only during their active validity period.</p>

<h2>9. GST and Tax Policy</h2>
<p>All product prices are inclusive/exclusive of applicable Goods and Services Tax (GST) as displayed at checkout. A valid GST invoice will be issued for confirmed residential, hospitality, and commercial orders.</p>

<h2>10. Payment Terms (UPI, Cards, Net Banking, Razorpay)</h2>
<p>Online payments are processed securely through <strong>Razorpay</strong> supporting UPI, Credit/Debit Cards, Net Banking, and Wallets. Orders paid online are confirmed only after payment signature verification.</p>

<h2>11. Cash on Delivery (COD) Conditions</h2>
<p>Cash on Delivery is available on eligible PIN codes as determined by our courier partners. Customers must pay the full invoice amount in cash/UPI at the time of delivery before opening sealed crates.</p>

<h2>12. Order Confirmation</h2>
<p>Receipt of an order number confirms your order request. Saturn Light reserves the right to cancel or limit orders in cases of stock unavailability, pricing errors, or unserviceable delivery locations.</p>

<h2>13. Order Cancellation</h2>
<p>Orders may be cancelled by the customer before shipment dispatch from the My Orders section. Once an AWB is assigned or pickup is scheduled, standard return terms apply.</p>

<h2>14. Shipping and Delivery</h2>
<p>Luminaires are packed in foam-cushioned protective cartons and fulfilled via registered courier partners (including Shiprocket integrated couriers). Estimated delivery dates are indicative and may vary due to regional transit schedules.</p>

<h2>15. Return and Refund Conditions</h2>
<p>Eligible unused lighting fixtures in original packaging may be returned within 7 days of delivery as detailed in our Return Policy and Refund Policy. Approved refunds are processed within 5–7 business days.</p>

<h2>16. Replacement Conditions</h2>
<p>Transit-damaged glass/crystal diffusers, defective LED drivers, or incorrect items reported within 48 hours of delivery with unboxing proof are eligible for free replacement subject to inspection.</p>

<h2>17. Warranty Terms</h2>
<p>All Saturn Light LED chandeliers, pendant lights, magnetic track systems, COB downlights, and outdoor fixtures carry a 1-to-2 year warranty on integrated LED modules and drivers. Physical breakage or improper electrical wiring voids warranty.</p>

<h2>18. Customer Responsibilities</h2>
<p>Customers must ensure installation is carried out by a qualified electrician on a stabilized 220–240V AC supply (or specified 48V DC magnetic driver) and provide accurate delivery details and 6-digit PIN code.</p>

<h2>19. Prohibited Activities</h2>
<p>Unauthorized scraping, fraudulent transactions, chargeback abuse, false reviews, or interference with platform security are strictly prohibited.</p>

<h2>20. Intellectual Property Rights</h2>
<p>All trademarks, luminaire designs, logos, studio photography, text, and software on Saturn Light are the intellectual property of Saturn Light or its licensors.</p>

<h2>21. Privacy and Data Protection</h2>
<p>Your personal data is collected and processed in accordance with our Privacy Policy and applicable Indian data protection laws (Information Technology Act, 2000 &amp; DPDP Act, 2023).</p>

<h2>22. Limitation of Liability</h2>
<p>To the maximum extent permitted by law, Saturn Light's total liability for any claim arising from a purchase shall not exceed the amount paid by the customer for that specific order.</p>

<h2>23. Governing Law (India)</h2>
<p>These Terms &amp; Conditions are governed by and construed in accordance with the laws of India, with exclusive jurisdiction of courts in Ahmedabad, Gujarat.</p>

<h2>24. Dispute Resolution</h2>
<p>Any dispute shall first be attempted to be resolved amicably through customer support and grievance redressal within 30 days before initiating legal proceedings.</p>

<h2>25. Grievance Officer Details</h2>
<p><strong>Grievance Officer — Saturn Light</strong><br/>Email: <a href="mailto:support@saturnlight.com">support@saturnlight.com</a> | Phone: +91 97261 52534<br/>Address: VISHALA ESTATE, 36, EAST)-1, nr. Sardar Patel Ring Road, Kathwada GIDC, Odhav Industrial Estate, Odhav, Kathwada, Ahmedabad, Gujarat 382415.</p>

<h2>26. Effective Date</h2>
<p>Effective from: <strong>01 January 2026</strong></p>

<h2>27. Last Updated Date</h2>
<p>Last Updated: <strong>19 December 2026</strong></p>
`.trim();

const SEED_LEGAL_PAGES = [
  {
    title: 'Terms & Conditions',
    slug: 'terms-and-conditions',
    content: TERMS_HTML,
    isMandatoryCheckout: true,
    sortOrder: 1,
  },
  {
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    content: `<h2>Privacy Policy</h2><p>Saturn Light respects your privacy and handles personal data (name, email, phone, delivery address, and order records) in compliance with Indian data protection regulations.</p><h3>Information We Collect</h3><ul><li>Account details (name, email, phone number)</li><li>Delivery address and 6-digit PIN code for courier fulfillment</li><li>Order history and payment verification metadata (we do not store full card numbers or CVV)</li></ul><h3>Data Usage &amp; Security</h3><p>Your data is used strictly for order processing, OTP verification, Shiprocket courier dispatch, and lighting concierge support. Contact <a href="mailto:support@saturnlight.com">support@saturnlight.com</a> for data deletion or correction requests.</p>`,
    isMandatoryCheckout: true,
    sortOrder: 2,
  },
  {
    title: 'Return Policy',
    slug: 'return-policy',
    content: `<h2>Return Policy</h2><p>Luminaires may be returned within <strong>7 days</strong> of delivery if they are unused, unmounted, and in original protective packaging with all crystal/glass elements, canopies, and LED drivers intact.</p><ul><li>Transit-damaged or wrong items must be reported within 48 hours of delivery.</li><li>Custom-cut magnetic tracks or fixtures damaged due to improper electrical wiring are not eligible for return.</li></ul>`,
    isMandatoryCheckout: true,
    sortOrder: 3,
  },
  {
    title: 'Refund Policy',
    slug: 'refund-policy',
    content: `<h2>Refund Policy</h2><p>Once a returned luminaire passes quality inspection at our studio warehouse, your refund is initiated within 48 hours.</p><ul><li><strong>Prepaid Orders (Razorpay):</strong> Credited back to the original UPI/card/bank account in 5–7 business days.</li><li><strong>Cash on Delivery Orders:</strong> Refunded via NEFT/UPI to your verified bank account within 5–7 business days.</li></ul>`,
    isMandatoryCheckout: true,
    sortOrder: 4,
  },
  {
    title: 'Cancellation Policy',
    slug: 'cancellation-policy',
    content: `<h2>Cancellation Policy</h2><p>Customers can cancel an order directly from <strong>My Account &rarr; My Orders</strong> at any time before the shipment is dispatched.</p><p>Once an AWB is generated and pickup is completed, cancellations are handled under our Return &amp; Refund Policy.</p>`,
    isMandatoryCheckout: false,
    sortOrder: 5,
  },
  {
    title: 'Shipping & Delivery Policy',
    slug: 'shipping-and-delivery-policy',
    content: `<h2>Shipping &amp; Delivery Policy</h2><p>Orders are typically dispatched within 24–48 business hours in shock-insulated cartons from our Ahmedabad studio hub via Shiprocket-partnered couriers.</p><ul><li>Live courier charges and estimated delivery dates are shown at checkout based on your 6-digit PIN code.</li><li>Live AWB tracking is available inside <strong>My Orders</strong>.</li></ul>`,
    isMandatoryCheckout: false,
    sortOrder: 6,
  },
  {
    title: 'Replacement Policy',
    slug: 'replacement-policy',
    content: `<h2>Replacement Policy</h2><p>If you receive a defective LED driver, transit-damaged glass diffuser, or mismatched fixture, you may request a free replacement within 48 hours of delivery by contacting <a href="mailto:support@saturnlight.com">support@saturnlight.com</a> with order number and unboxing photos/video.</p>`,
    isMandatoryCheckout: false,
    sortOrder: 7,
  },
  {
    title: 'Warranty Policy',
    slug: 'warranty-policy',
    content: `<h2>Warranty Policy</h2><p>Saturn Light chandeliers, pendants, magnetic track systems, COB downlights, and outdoor fixtures include a 1-to-2 year warranty against LED module and driver defects as specified on each product page.</p><p>Warranty excludes physical glass breakage after delivery, voltage surges without protection, or unauthorized modifications.</p>`,
    isMandatoryCheckout: false,
    sortOrder: 8,
  },
  {
    title: 'Payment Policy',
    slug: 'payment-policy',
    content: `<h2>Payment Policy</h2><p>We support <strong>Cash on Delivery (COD)</strong> on serviceable PIN codes and <strong>Online Payments via Razorpay</strong> (UPI, Visa/Mastercard/RuPay Cards, Net Banking, and Wallets).</p><p>All online transactions are encrypted and verified via server-side cryptographic signature checks.</p>`,
    isMandatoryCheckout: false,
    sortOrder: 9,
  },
  {
    title: 'Cookie Policy',
    slug: 'cookie-policy',
    content: `<h2>Cookie Policy</h2><p>Saturn Light uses essential cookies and local storage strictly for authentication sessions, cart persistence, and light/dark theme preferences.</p>`,
    isMandatoryCheckout: false,
    sortOrder: 10,
  },
];

export async function seedLegalPages(): Promise<void> {
  for (const item of SEED_LEGAL_PAGES) {
    const existing = await LegalPage.findOne({ slug: item.slug });
    if (!existing) {
      await LegalPage.create({
        ...item,
        status: 'published',
        isActive: true,
        version: 1,
        effectiveDate: EFFECTIVE_DATE,
      });
    } else if (
      typeof existing.content === 'string' &&
      (existing.content.includes('Optional Motors') ||
        /staturn/i.test(existing.content))
    ) {
      existing.content = item.content;
      existing.title = item.title;
      await existing.save();
    }
  }
}
