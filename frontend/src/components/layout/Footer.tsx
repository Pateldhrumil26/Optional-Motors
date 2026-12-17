import { Link } from '@tanstack/react-router';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter } from '@/types';

const SHOP_CATEGORIES: Array<{ label: string; category: CategoryFilter }> = [
  { label: 'All Products', category: 'All' },
  { label: 'Lighting & LEDs', category: 'Lighting' },
  { label: 'Car Electronics', category: 'Car Electronics' },
  { label: 'Interior Accessories', category: 'Interior Accessories' },
  { label: 'Exterior Accessories', category: 'Exterior Accessories' },
  { label: 'Car & Utility Gear', category: 'Car Accessories' },
];

export function Footer() {
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const theme = useStorefrontStore((s) => s.theme);
  const user = useAuthStore((s) => s.user);

  const handleCategoryClick = (category: CategoryFilter) => {
    setActiveCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container">
        {/* Main 4-Column Footer Grid */}
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link
              to="/"
              className="footer-logo"
              aria-label="Optional Motors Home"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                width: 'fit-content',
              }}
            >
              <img
                src={
                  theme === 'light'
                    ? '/images/logo-light.png'
                    : '/images/logo-dark.png'
                }
                alt="Optional Motors"
                style={{
                  height: '36px',
                  width: 'auto',
                  display: 'block',
                  objectFit: 'contain',
                }}
              />
            </Link>
            <p className="footer-tagline">
              Premium automotive accessories, high-output LED lighting, and smart
              car electronics engineered for Indian roads.
            </p>
            <div className="footer-badges">
              <span className="footer-badge">ISO Quality Checked</span>
              <span className="footer-badge">Genuine OEM+ Parts</span>
            </div>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Shop Categories</h3>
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
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Customer &amp; Pages</h3>
            <ul className="footer-link-list">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/products">All Products</Link>
              </li>
              <li>
                <Link to="/catalog">Catalogs</Link>
              </li>
              <li>
                <Link to="/about">About Us</Link>
              </li>
              <li>
                <Link to="/contact">Contact Us</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/account">My Account</Link>
              </li>
              <li>
                <Link to="/account/orders">Track My Orders</Link>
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
              {!user && (
                <li>
                  <Link to="/login">Sign In / Register</Link>
                </li>
              )}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Showroom &amp; Location</h3>
            <ul className="footer-contact-list">
              <li>
                <MapPin size={16} className="footer-contact-icon" />
                <div>
                  <span>
                    Plot 42, Auto Hub Industrial Area, Ahmedabad, Gujarat 380015
                  </span>
                  <a
                    href="https://maps.google.com/?q=Auto+Hub+Industrial+Area+Ahmedabad+Gujarat+380015"
                    target="_blank"
                    rel="noreferrer"
                    className="footer-map-link"
                  >
                    View on Google Maps <ExternalLink size={12} />
                  </a>
                </div>
              </li>
              <li>
                <Phone size={16} className="footer-contact-icon" />
                <a href="tel:+919876543210">+91 98765 43210</a>
              </li>
              <li>
                <Clock size={16} className="footer-contact-icon" />
                <span>Mon–Sat, 9:30 AM – 7:00 PM IST</span>
              </li>
              <li>
                <Mail size={16} className="footer-contact-icon" />
                <a href="mailto:support@optionalmotors.com">
                  support@optionalmotors.com
                </a>
              </li>
              <li className="footer-contact-cta">
                <a href="/#contact">Send us a message &rarr;</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div
          className="footer-bottom"
          style={{ justifyContent: 'center', textAlign: 'center' }}
        >
          <p className="footer-copy" style={{ margin: '0 auto', textAlign: 'center' }}>
            &copy; 2026 Optional Motors. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
