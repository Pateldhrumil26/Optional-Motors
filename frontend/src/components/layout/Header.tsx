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
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BrandLogo } from '@/components/ui';
import { fetchStoreSettingsApi } from '@/services/cms.service';
import { fetchProducts } from '@/services/storefront.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CategoryFilter, Product } from '@/types';
import { formatCurrency } from '@/utils/format';

const FALLBACK_ANNOUNCEMENTS = [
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

const SPACE_LINKS: Array<{ label: string; category: CategoryFilter }> = [
  { label: 'Living Room Lighting', category: 'Chandeliers' },
  { label: 'Dining & Kitchen Pendants', category: 'Pendant Lights' },
  { label: 'Bedroom & Bedside Sconces', category: 'Wall Lights' },
  { label: 'Hotel & Hospitality Lobbies', category: 'Chandeliers' },
  { label: 'Commercial & Office Tracks', category: 'Architectural & Track' },
  { label: 'Outdoor Facade & Garden', category: 'Outdoor Lights' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [announcements, setAnnouncements] = useState<string[]>(
    FALLBACK_ANNOUNCEMENTS,
  );
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  const navigate = useNavigate();
  const theme = useStorefrontStore((s) => s.theme);
  const toggleTheme = useStorefrontStore((s) => s.toggleTheme);
  const openCart = useStorefrontStore((s) => s.openCart);
  const cart = useStorefrontStore((s) => s.cart);
  const searchQuery = useStorefrontStore((s) => s.searchQuery);
  const setSearchQuery = useStorefrontStore((s) => s.setSearchQuery);
  const setActiveCategory = useStorefrontStore((s) => s.setActiveCategory);
  const showToast = useStorefrontStore((s) => s.showToast);
  const siteMasters = useStorefrontStore((s) => s.siteMasters);
  const storeSettings = useStorefrontStore((s) => s.storeSettings);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (
      storeSettings?.announcementMessages &&
      storeSettings.announcementMessages.length > 0
    ) {
      setAnnouncements(storeSettings.announcementMessages);
      return;
    }
    void fetchStoreSettingsApi()
      .then((s) => {
        if (s.announcementMessages && s.announcementMessages.length > 0) {
          setAnnouncements(s.announcementMessages);
        }
      })
      .catch(() => {});
  }, [storeSettings]);

  const dynamicCollectionLinks = useMemo(() => {
    const cats = siteMasters?.categories;
    if (cats && cats.length > 0) {
      return [
        { label: 'All Lighting Collections', category: 'All' as CategoryFilter },
        ...cats.map((c) => ({
          label: c.title,
          category: c.title as CategoryFilter,
        })),
      ];
    }
    return COLLECTION_LINKS;
  }, [siteMasters?.categories]);

  const dynamicSpaceLinks = useMemo(() => {
    const spaces = siteMasters?.vehicleTypes;
    if (spaces && spaces.length > 0) {
      return spaces.map((s) => ({
        label: s.title,
        category: 'All' as CategoryFilter,
        space: s.title,
      }));
    }
    return SPACE_LINKS.map((s) => ({ ...s, space: '' }));
  }, [siteMasters?.vehicleTypes]);

  const showrooms = storeSettings?.showrooms || [];

  useEffect(() => {
    if (!searchOpen || allProducts.length > 0) return;
    void fetchProducts()
      .then(setAllProducts)
      .catch(() => {});
  }, [searchOpen, allProducts.length]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((idx) => (idx + 1) % announcements.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const liveSearchMatches = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return allProducts.slice(0, 4);
    return allProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term),
      )
      .slice(0, 4);
  }, [allProducts, searchQuery]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const isHome = pathname === '/';
  const isSale = pathname === '/sale';
  const isProducts =
    pathname === '/products' || pathname.startsWith('/products/');
  const isCustom = pathname === '/custom-lighting';
  const isContact = pathname === '/contact';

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
                (i) => (i - 1 + announcements.length) % announcements.length,
              )
            }
          >
            <ChevronLeft size={14} strokeWidth={1.6} />
          </button>
          <p key={announcementIdx} className="announcement-bar__text">
            {announcements[announcementIdx % announcements.length]}
          </p>
          <button
            type="button"
            className="announcement-bar__arrow"
            aria-label="Next announcement"
            onClick={() =>
              setAnnouncementIdx((i) => (i + 1) % announcements.length)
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
              <BrandLogo size="lg" />
            </Link>
          </div>

          <nav
            className={`main-nav${menuOpen ? ' open' : ''}`}
            id="mainNav"
            aria-label="Primary Navigation"
          >
            <ul className="nav-list">
              <li className="nav-item-dropdown">
                <Link
                  to="/products"
                  className={`nav-link${isProducts ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Collections <ChevronDown size={13} strokeWidth={1.5} />
                </Link>
                <ul className="prestige-dropdown" role="menu">
                  {dynamicCollectionLinks.map((item) => (
                    <li key={item.label} role="none">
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
                      2026 Lookbooks &rarr;
                    </Link>
                  </li>
                </ul>
              </li>

              <li>
                <Link
                  to="/sale"
                  className={`nav-link nav-link--sale${isSale ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Sale
                </Link>
              </li>

              <li className="nav-item-dropdown">
                <button
                  type="button"
                  className="nav-link"
                  onClick={() => void handleCollectionJump('All')}
                >
                  Spaces <ChevronDown size={13} strokeWidth={1.5} />
                </button>
                <ul className="prestige-dropdown" role="menu">
                  {dynamicSpaceLinks.map((item) => (
                    <li key={item.label} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          if (item.space) {
                            setSearchQuery(item.space);
                          }
                          void handleCollectionJump(item.category);
                        }}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>

              <li>
                <Link
                  to="/custom-lighting"
                  className={`nav-link${isCustom ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Custom Lighting
                </Link>
              </li>

              <li>
                <Link
                  to="/portfolio"
                  className={`nav-link${pathname === '/portfolio' ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Portfolio
                </Link>
              </li>

              <li>
                <Link
                  to="/blogs"
                  className={`nav-link${pathname.startsWith('/blogs') ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Guides
                </Link>
              </li>

              <li className="nav-item-dropdown">
                <Link
                  to="/contact"
                  className={`nav-link${isContact ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Contact{showrooms.length > 0 && <ChevronDown size={13} strokeWidth={1.5} />}
                </Link>
                {showrooms.length > 0 && (
                  <ul className="prestige-dropdown" role="menu">
                    <li role="none">
                      <Link
                        to="/contact"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                      >
                        Contact &amp; Consultation
                      </Link>
                    </li>
                    {showrooms.map((sr) => (
                      <li key={sr.name} role="none">
                        <Link
                          to="/contact"
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                        >
                          {sr.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              <li className="mobile-nav-only">
                <Link
                  to="/track-order"
                  className="nav-link"
                  onClick={() => setMenuOpen(false)}
                >
                  Track Your Order
                </Link>
              </li>
              <li className="mobile-nav-only">
                <Link
                  to="/about"
                  className="nav-link"
                  onClick={() => setMenuOpen(false)}
                >
                  About Us
                </Link>
              </li>
              <li className="mobile-nav-only">
                <Link
                  to="/"
                  className={`nav-link${isHome ? ' active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </Link>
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
                        Admin ERP Panel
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
              to="/track-order"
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
                  placeholder="Search chandeliers, 3CCT pendants, alabaster sconces, magnetic tracks..."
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

              {liveSearchMatches.length > 0 && (
                <div className="sl-search-results">
                  {liveSearchMatches.map((item) => (
                    <Link
                      key={item.id}
                      to="/products/$productId"
                      params={{ productId: item.id }}
                      className="sl-search-item"
                      onClick={() => setSearchOpen(false)}
                    >
                      <img src={item.image} alt={item.name} />
                      <div style={{ minWidth: 0 }}>
                        <span className="sl-search-item-title">{item.name}</span>
                        <span className="sl-search-item-price">
                          {formatCurrency(item.discountedPrice ?? item.price)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
