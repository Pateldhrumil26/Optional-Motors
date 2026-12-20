import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import {
  KeyRound,
  LogOut,
  MapPin,
  Package,
  User as UserIcon,
} from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { GlobalBadge, Spinner } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';

interface AccountLayoutProps {
  children: ReactNode;
  hideSidebar?: boolean;
}

export function AccountLayout({
  children,
  hideSidebar = false,
}: AccountLayoutProps) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const logout = useAuthStore((s) => s.logout);
  const showToast = useStorefrontStore((s) => s.showToast);

  const loggingOut = useRef(false);

  useEffect(() => {
    if (initialized && !user && !loggingOut.current) {
      void navigate({ to: '/login', search: { redirect: pathname } });
    }
  }, [initialized, user, navigate, pathname]);

  if (!initialized || !user) {
    return (
      <section className="portal-section">
        <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: '2.5rem 0' }}>
          <Spinner size={32} />
        </div>
      </section>
    );
  }

  const navItems = [
    { to: '/account/profile' as const, label: 'My Profile', icon: UserIcon },
    { to: '/account/orders' as const, label: 'My Orders', icon: Package },
    { to: '/account/addresses' as const, label: 'Addresses', icon: MapPin },
    {
      to: '/account/change-password' as const,
      label: 'Change Password',
      icon: KeyRound,
    },
  ];

  const handleLogout = async () => {
    loggingOut.current = true;
    await logout();
    showToast('Signed out successfully');
    await navigate({ to: '/' });
  };

  return (
    <section className="portal-section">
      <div className="container">
        {hideSidebar ? (
          <div className="portal-main" style={{ maxWidth: '960px', margin: '0 auto' }}>
            {children}
          </div>
        ) : (
          <div className="portal-shell">
            <aside className="portal-sidebar" aria-label="Account navigation">
            <div className="portal-sidebar-head">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h3 style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{user.name}</h3>
                <GlobalBadge tone={user.isVerified ? 'success' : 'warning'}>
                  {user.isVerified ? 'Verified' : 'Unverified'}
                </GlobalBadge>
              </div>
              <p>{user.email}</p>
            </div>

            <nav className="portal-nav">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.to ||
                  (item.to === '/account/profile' && pathname === '/account');
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`portal-nav-link${active ? ' active' : ''}`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                className="portal-nav-link"
                onClick={handleLogout}
                style={{ color: '#ef4444', marginTop: '0.5rem' }}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          <div className="portal-main">{children}</div>
        </div>
        )}
      </div>
    </section>
  );
}
