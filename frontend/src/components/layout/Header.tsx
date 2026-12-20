import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Moon,
  Search,
  Shield,
  ShoppingBag,
  Sun,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { BrandLogo } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter } from '@/types';

const ANNOUNCEMENTS = [
  'Saturn Light — Brightness For Today & Tomorrow • Free Insured Delivery Over ₹2,999',
  'Luxury Chandeliers, 3CCT Pendants & 48V Magnetic Tracks • 2-Year LED Warranty',
  'Cash on Delivery & Verified Razorpay Checkout Available Nationwide',
];

const COLLECTION_LINKS: Array<{ label: string; category: CategoryFilter }> = [
  { label: 'All Lighting Collections', category: 'All' },
  { label: 'Crystal & Glass Chandeliers', category: 'Chandeliers' },
  { label: '3CCT Pendant Lights', category: 'Pendant Lights' },
  { label: 'Alabaster & Brass Wall Lights', category: 'Wall Lights' },
  { label: 'Table & Floor Lamps', category: 'Table & Floor Lamps' },
  { label: '48V Magnetic & Architectural', category: 'Architectural & Track' },
  { label: 'IP65 Outdoor & Facade Lights', category: 'Outdoor Lights' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);

  const navigate = useNavigate();
  const theme = useStorefrontStore((s) => s.theme);
  const toggleTheme = useStorefrontStore((s) => s.toggleTheme);
  const openCart = useStorefrontStore((s) => s.openCart);
  const cart = useStorefrontStore((s) => s.cart);
  const searchQuery = useStorefrontStore((s) => s.searchQuery);
  const setSearchQuery = useStorefrontStore((s) => s.setSearchQuery);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const showToast = useStorefrontStore((s) => s.showToast);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((idx) => (idx + 1) % ANNOUNCEMENTS.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const isAbout = pathname === '/about';
  const isContact = pathname === '/contact';
  const isProducts =
    pathname === '/products' || pathname.startsWith('/products/');
  const isCatalog =
    pathname === '/catalog' || pathname.startsWith('/catalog/');
  const isHome = pathname === '/';

  const handleLogout = async () => {
    await logout();
    showToast('Signed out successfully');
    setMenuOpen(false);
    await navigate({ to: '/' });
  };

  const handleCollectionJump = async (category: CategoryFilter) => {
    setActiveCategory(category);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    await navigate({ to: '/products' });
  };

  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    setMenuOpen(false);
    await navigate({ to: '/products' });
  };

  return (
    <>
      <aside className="announcement-bar" aria-label="Store announcements">
        <div className="announcement-bar__inner">
          <button
            type="button"
            className="announcement-bar__arrow"
            aria-label="Previous announcement"
            onClick={() =>
              setAnnouncementIdx(
                (i) => (i - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length,
              )
            }
          >
            <ChevronLeft size={14} strokeWidth={1.6} />
          </button>
          <p key={announcementIdx} className="announcement-bar__text">
            {ANNOUNCEMENTS[announcementIdx]}
          </p>
          <button
            type="button"
            className="announcement-bar__arrow"
            aria-label="Next announcement"
            onClick={() =>
              setAnnouncementIdx((i) => (i + 1) % ANNOUNCEMENTS.length)
            }
          >
            <ChevronRight size={14} strokeWidth={1.6} />
          </button>
        </div>
      </aside>

      <header
        className={`site-header${scrolled ? ' is-scrolled' : ''}`}
        id="top"
      >
        <div className="container header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mainNav"
            >
              <span />
              <span />
              <span />
            </button>

            <Link to="/" className="brand" aria-label="Saturn Light Home">
              <BrandLogo size="md" />
            </Link>
          </div>

          <nav
            className={`main-nav${menuOpen ? ' open' : ''}`}
            id="mainNav"
            aria-label="Primary Navigation"
          >
            <ul className="nav-list">
              <li>
                <Link
                  to="/"
                  className={`nav-link${isHome ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </Link>
              </li>

              <li className="nav-item-dropdown">
                <Link
                  to="/products"
                  className={`nav-link${isProducts ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Collections <ChevronDown size={13} strokeWidth={1.5} />
                </Link>
                <ul className="prestige-dropdown" role="menu">
                  {COLLECTION_LINKS.map((item) => (
                    <li key={item.category} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleCollectionJump(item.category)}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                  <li
                    role="none"
                    style={{
                      borderTop: '1px solid var(--border-color)',
                      paddingTop: '0.45rem',
                      marginTop: '0.2rem',
                    }}
                  >
                    <Link
                      to="/catalog"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                    >
                      2026 Lighting Lookbooks &rarr;
                    </Link>
                  </li>
                </ul>
              </li>

              <li>
                <Link
                  to="/products"
                  className="nav-link"
                  onClick={() => {
                    setActiveCategory('Chandeliers');
                    setMenuOpen(false);
                  }}
                >
                  Chandeliers
                </Link>
              </li>

              <li>
                <Link
                  to="/products"
                  className="nav-link"
                  onClick={() => {
                    setActiveCategory('Architectural & Track');
                    setMenuOpen(false);
                  }}
                >
                  Architectural
                </Link>
              </li>

              <li>
                <Link
                  to="/catalog"
                  className={`nav-link${isCatalog ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Catalogs
                </Link>
              </li>

              <li>
                <Link
                  to="/about"
                  className={`nav-link${isAbout ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  About Us
                </Link>
              </li>

              <li>
                <Link
                  to="/contact"
                  className={`nav-link${isContact ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Contact
                </Link>
              </li>

              <li className="mobile-nav-only">
                <button
                  type="button"
                  className={`nav-link${pathname === '/cart' ? ' active' : ''}`}
                  onClick={() => {
                    setMenuOpen(false);
                    openCart();
                  }}
                >
                  Cart ({totalItems})
                </button>
              </li>
              {user ? (
                <>
                  <li className="mobile-nav-only">
                    <Link
                      to="/account/profile"
                      className="nav-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      My Account ({user.name.split(' ')[0]})
                    </Link>
                  </li>
                  {user.role === 'admin' && (
                    <li className="mobile-nav-only">
                      <Link
                        to="/admin/dashboard"
                        className="nav-link"
                        onClick={() => setMenuOpen(false)}
                      >
                        Admin Dashboard
                      </Link>
                    </li>
                  )}
                  <li className="mobile-nav-only">
                    <button
                      type="button"
                      className="nav-link nav-link--sale"
                      onClick={() => void handleLogout()}
                    >
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="mobile-nav-only">
                    <Link
                      to="/login"
                      className="nav-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                  </li>
                  <li className="mobile-nav-only">
                    <Link
                      to="/register"
                      className="nav-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>

          <div className="header-actions" aria-label="Secondary navigation">
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label="Toggle product search"
              title="Search lighting"
            >
              {searchOpen ? (
                <X size={20} strokeWidth={1.5} />
              ) : (
                <Search size={20} strokeWidth={1.5} />
              )}
            </button>

            <Link
              to={user ? '/account/orders' : '/login'}
              className="header-icon-btn"
              title="Track your order"
              aria-label="Track your order"
            >
              <Truck size={20} strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              className="header-icon-btn"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              title="Toggle Light / Dark Theme"
            >
              {theme === 'dark' ? (
                <Sun size={19} strokeWidth={1.5} />
              ) : (
                <Moon size={19} strokeWidth={1.5} />
              )}
            </button>

            {user ? (
              <div className="header-user-menu">
                {user.role === 'admin' && (
                  <Link
                    to="/admin/dashboard"
                    className="header-icon-btn"
                    title="Admin ERP Dashboard"
                    aria-label="Admin Dashboard"
                  >
                    <Shield size={19} strokeWidth={1.5} />
                  </Link>
                )}
                <Link
                  to="/account/profile"
                  className="header-icon-btn"
                  title={`My Account (${user.name})`}
                  aria-label="My Account"
                >
                  <User size={20} strokeWidth={1.5} />
                </Link>
                <button
                  type="button"
                  className="header-icon-btn"
                  onClick={() => void handleLogout()}
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut size={18} strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div className="header-user-menu">
                <Link
                  to="/login"
                  className="header-icon-btn"
                  title="Sign In / Create Account"
                  aria-label="Sign In"
                >
                  <User size={20} strokeWidth={1.5} />
                </Link>
              </div>
            )}

            <button
              type="button"
              className="header-icon-btn"
              onClick={openCart}
              aria-label="Open shopping cart"
              title="Shopping Cart"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              <span className="cart-count-dot">{totalItems}</span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="header-search-bar">
            <div className="container">
              <form
                className="header-search-form"
                onSubmit={(e) => void handleSearchSubmit(e)}
              >
                <Search
                  size={18}
                  strokeWidth={1.5}
                  style={{ color: 'var(--text-muted)', flexShrink: 0 }}
                />
                <input
                  type="search"
                  className="header-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for crystal chandeliers, 3CCT pendants, alabaster sconces, magnetic tracks..."
                  aria-label="Search store"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="header-icon-btn"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
                <button type="submit" className="om-btn om-btn-primary om-btn-sm">
                  Search
                </button>
              </form>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
