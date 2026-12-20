import { Link } from '@tanstack/react-router';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter } from '@/types';

const DIRECTORY_GROUPS: Array<{
  title: string;
  items: Array<{ label: string; category: CategoryFilter }>;
}> = [
  {
    title: 'Chandeliers',
    items: [
      { label: 'Crystal Ring Chandeliers', category: 'Chandeliers' },
      { label: 'Blown-Glass Chandeliers', category: 'Chandeliers' },
      { label: 'Double-Height Duplex Foyers', category: 'Chandeliers' },
      { label: 'Contemporary LED Chandeliers', category: 'Chandeliers' },
    ],
  },
  {
    title: 'Pendants & Hanging',
    items: [
      { label: '3CCT Linear Dining Pendants', category: 'Pendant Lights' },
      { label: 'Brushed Brass Hanging Bars', category: 'Pendant Lights' },
      { label: 'Kitchen Island Luminaires', category: 'Pendant Lights' },
      { label: 'Sculptural Drop Pendants', category: 'Pendant Lights' },
    ],
  },
  {
    title: 'Wall & Ceiling',
    items: [
      { label: 'Spanish Alabaster Sconces', category: 'Wall Lights' },
      { label: 'Brushed Brass Wall Lights', category: 'Wall Lights' },
      { label: 'Bedside & Corridor Sconces', category: 'Wall Lights' },
      { label: 'Mirror & Vanity Luminaires', category: 'Wall Lights' },
    ],
  },
  {
    title: 'Table & Floor Lamps',
    items: [
      { label: 'Brass Dome Table Lamps', category: 'Table & Floor Lamps' },
      { label: 'Arched Opal Floor Lamps', category: 'Table & Floor Lamps' },
      { label: 'Bedside Dimmer Lamps', category: 'Table & Floor Lamps' },
      { label: 'Lounge & Study Lamps', category: 'Table & Floor Lamps' },
    ],
  },
  {
    title: 'Architectural & LED',
    items: [
      { label: '48V Nanoslim Magnetic Tracks', category: 'Architectural & Track' },
      { label: 'Anti-Glare COB Downlights', category: 'Architectural & Track' },
      { label: 'Gimbal Spot & Flood Modules', category: 'Architectural & Track' },
      { label: 'Recessed Ceiling Systems', category: 'Architectural & Track' },
    ],
  },
  {
    title: 'Outdoor & Facade',
    items: [
      { label: 'IP65 Up-Down Facade Lights', category: 'Outdoor Lights' },
      { label: 'Garden & Pathway Bollards', category: 'Outdoor Lights' },
      { label: 'Terrace & Gate Wall Washers', category: 'Outdoor Lights' },
      { label: 'All Saturn Light Collections', category: 'All' },
    ],
  },
];

const SHOP_CATEGORIES: Array<{ label: string; category: CategoryFilter }> = [
  { label: 'All Lighting', category: 'All' },
  { label: 'Chandeliers', category: 'Chandeliers' },
  { label: 'Pendant Lights', category: 'Pendant Lights' },
  { label: 'Wall Lights', category: 'Wall Lights' },
  { label: 'Table & Floor Lamps', category: 'Table & Floor Lamps' },
  { label: 'Architectural & Track', category: 'Architectural & Track' },
  { label: 'Outdoor Lights', category: 'Outdoor Lights' },
];

export function Footer() {
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const user = useAuthStore((s) => s.user);

  const handleCategoryClick = (category: CategoryFilter) => {
    setActiveCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container">
        {/* Ankur Lighting Style Top Category Directory (fcat) */}
        <nav className="fcat" aria-label="Browse lighting by category">
          <h2 className="fcat__title">Browse All Lighting</h2>
          <div className="fcat__grid">
            {DIRECTORY_GROUPS.map((group) => (
              <div className="fcat__group" key={group.title}>
                <h3 className="fcat__grouptitle">{group.title}</h3>
                <ul className="fcat__list">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <Link
                        to="/products"
                        onClick={() => handleCategoryClick(item.category)}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {/* Main 4-Column Prestige Footer Grid */}
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link
              to="/"
              className="footer-logo"
              aria-label="Saturn Light Home"
            >
              <BrandLogo size="md" variant="stacked" />
            </Link>
            <span className="footer-tagline">
              Brightness For Today &amp; Tomorrow — Luxury chandeliers, sculptural
              pendants, Spanish alabaster sconces, and 48V architectural LED
              systems crafted for homes, hotels, and commercial spaces across
              India.
            </span>
            <div className="footer-badges">
              <span className="footer-badge">CRI 95+ Photometrics</span>
              <span className="footer-badge">2-Year LED Warranty</span>
            </div>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Discover Saturn Light</h3>
            <ul className="footer-link-list">
              {SHOP_CATEGORIES.map((item) => (
                <li key={item.category}>
                  <Link
                    to="/products"
                    onClick={() => handleCategoryClick(item.category)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/catalog">2026 Architectural Catalogues</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Customer Support</h3>
            <ul className="footer-link-list">
              <li>
                <Link to="/contact">Contact Us</Link>
              </li>
              <li>
                <Link to="/account/orders">Track Your Order</Link>
              </li>
              <li>
                <Link to="/about">About Saturn Light</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Bag</Link>
              </li>
              <li>
                <Link to="/account">My Account</Link>
              </li>
              <li>
                <Link to="/account/addresses">Saved Addresses</Link>
              </li>
              <li>
                <Link
                  to="/legal/$slug"
                  params={{ slug: 'terms-and-conditions' }}
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  to="/legal/$slug"
                  params={{ slug: 'privacy-policy' }}
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/legal/$slug"
                  params={{ slug: 'return-policy' }}
                >
                  Return &amp; Refund Policy
                </Link>
              </li>
              {!user && (
                <li>
                  <Link to="/login">Sign In / Create Account</Link>
                </li>
              )}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Showroom &amp; Lighting Studio</h3>
            <ul className="footer-contact-list">
              <li>
                <MapPin
                  size={15}
                  strokeWidth={1.5}
                  className="footer-contact-icon"
                />
                <div>
                  <span>
                    Plot 42, Design &amp; Lighting Precinct, SG Highway,
                    Ahmedabad, Gujarat 380054
                  </span>
                  <br />
                  <a
                    href="https://maps.google.com/?q=SG+Highway+Ahmedabad+Gujarat+380054"
                    target="_blank"
                    rel="noreferrer"
                    className="footer-map-link"
                  >
                    View on Google Maps <ExternalLink size={11} />
                  </a>
                </div>
              </li>
              <li>
                <Phone
                  size={15}
                  strokeWidth={1.5}
                  className="footer-contact-icon"
                />
                <a href="tel:+919876543210">Phone: +91 98765 43210</a>
              </li>
              <li>
                <Clock
                  size={15}
                  strokeWidth={1.5}
                  className="footer-contact-icon"
                />
                <span>Mon–Sat, 10:00 AM – 8:00 PM IST</span>
              </li>
              <li>
                <Mail
                  size={15}
                  strokeWidth={1.5}
                  className="footer-contact-icon"
                />
                <a href="mailto:support@saturnlight.com">
                  support@saturnlight.com
                </a>
              </li>
              <li className="footer-contact-cta">
                <Link to="/contact">Book Lighting Consultation &rarr;</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="footer-bottom">
          <p className="footer-copy">&copy; 2026 Saturn Light. All rights reserved.</p>
          <p className="footer-copy">Razorpay Verified &bull; Insured Pan-India Studio Dispatch</p>
        </div>
      </div>
    </footer>
  );
}
