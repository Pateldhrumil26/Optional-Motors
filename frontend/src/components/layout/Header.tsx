import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { LogOut, Moon, Shield, ShoppingCart, Sun, User } from 'lucide-react';
import { useState } from 'react';
import { GlobalButton } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const theme = useStorefrontStore((s) => s.theme);
  const toggleTheme = useStorefrontStore((s) => s.toggleTheme);
  const openCart = useStorefrontStore((s) => s.openCart);
  const cart = useStorefrontStore((s) => s.cart);
  const showToast = useStorefrontStore((s) => s.showToast);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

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

  return (
    <header className="site-header" id="top">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="Optional Motors Home">
          <span className="brand-logo" aria-hidden="true">
            <svg
              viewBox="0 0 40 40"
              width="36"
              height="36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="2"
                y="2"
                width="36"
                height="36"
                rx="8"
                fill="#18191E"
                stroke="#FF5A1F"
                strokeWidth="2.5"
              />
              <path
                d="M10 24L14 14H26L30 24"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="14.5" cy="25.5" r="2.5" fill="#FF5A1F" />
              <circle cx="25.5" cy="25.5" r="2.5" fill="#FF5A1F" />
              <path
                d="M16 19H24"
                stroke="#FF5A1F"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-name">
              OPTIONAL <span className="accent">MOTORS</span>
            </span>
            <span className="brand-tag">Performance &amp; Accessories</span>
          </span>
        </Link>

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
            <li>
              <Link
                to="/products"
                className={`nav-link${isProducts ? ' active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Products
              </Link>
            </li>
            <li>
              <Link
                to="/catalog"
                className={`nav-link${isCatalog ? ' active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Catalog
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
                    className="nav-link"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      color: '#ef4444',
                      cursor: 'pointer',
                    }}
                    onClick={handleLogout}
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
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>

        <div className="header-actions">
          <GlobalButton
            variant="secondary"
            size="md"
            iconOnly
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title="Toggle Dark / Light Theme"
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </GlobalButton>

          <GlobalButton
            variant="secondary"
            size="md"
            onClick={openCart}
            aria-label="Open shopping cart"
            leftIcon={<ShoppingCart size={18} />}
          >
            <span className="cart-label">Cart</span>
            <span className="cart-badge">{totalItems}</span>
          </GlobalButton>

          {user ? (
            <div className="header-user-menu">
              {user.role === 'admin' && (
                <Link to="/admin/dashboard">
                  <GlobalButton variant="outline" size="sm">
                    <Shield size={15} />
                    <span className="cart-label">Admin</span>
                  </GlobalButton>
                </Link>
              )}
              <Link to="/account/profile">
                <GlobalButton variant="secondary" size="sm">
                  <User size={15} />
                  <span className="cart-label">{user.name.split(' ')[0]}</span>
                </GlobalButton>
              </Link>
              <GlobalButton
                variant="ghost"
                size="sm"
                iconOnly
                onClick={handleLogout}
                title="Logout"
                aria-label="Logout"
              >
                <LogOut size={16} />
              </GlobalButton>
            </div>
          ) : (
            <div className="header-user-menu">
              <Link to="/login">
                <GlobalButton variant="outline" size="sm">
                  Sign In
                </GlobalButton>
              </Link>
              <Link to="/register">
                <GlobalButton variant="primary" size="sm">
                  Register
                </GlobalButton>
              </Link>
            </div>
          )}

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
        </div>
      </div>
    </header>
  );
}
