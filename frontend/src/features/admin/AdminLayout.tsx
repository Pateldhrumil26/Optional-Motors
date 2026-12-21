import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Scale,
  Search,
  Settings,
  ShoppingBag,
  Sliders,
  Sun,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BrandLogo,
  GlobalBadge,
  GlobalButton,
  PageSkeleton,
  SkeletonBlock,
} from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';

interface AdminLayoutProps {
  children: ReactNode;
}

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/admin/dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/reports' as const, label: 'Reports & Analytics', icon: BarChart3 },
      { to: '/admin/users' as const, label: 'Customers', icon: Users },
      { to: '/admin/contacts' as const, label: 'Contacts', icon: MessageSquare },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { to: '/admin/orders' as const, label: 'Orders', icon: ShoppingBag },
      { to: '/admin/shipping' as const, label: 'Shipping', icon: Truck },
      { to: '/admin/products' as const, label: 'Products', icon: Package },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/settings' as const, label: 'Store & Brand CMS', icon: Settings },
    ],
  },
];

const productMasterChildren = [
  {
    to: '/admin/master/categories' as const,
    label: 'Category',
  },
  {
    to: '/admin/master/vehicle-types' as const,
    label: 'Space Type',
  },
];

const masterDirectItems = [
  {
    to: '/admin/master/catalogs' as const,
    label: 'Catalog Master',
    icon: BookOpen,
  },
  {
    to: '/admin/cms/banners' as const,
    label: 'Banners & Hero CMS',
    icon: Package,
  },
  {
    to: '/admin/cms/blogs' as const,
    label: 'Blogs & Guides CMS',
    icon: BookOpen,
  },
  {
    to: '/admin/cms/projects' as const,
    label: 'Portfolio Projects',
    icon: Package,
  },
  {
    to: '/admin/reviews' as const,
    label: 'Reviews Moderation',
    icon: Tag,
  },
  {
    to: '/admin/custom-requests' as const,
    label: 'Custom Requests',
    icon: ShoppingBag,
  },
  {
    to: '/admin/master/shipping-charges' as const,
    label: 'Shipment Charges',
    icon: Truck,
  },
  {
    to: '/admin/discounts' as const,
    label: 'Discounts & Pricing',
    icon: Tag,
  },
  {
    to: '/admin/legal' as const,
    label: 'Terms & Conditions',
    icon: Scale,
  },
];

const PRODUCT_MASTER_PATHS = new Set<string>([
  '/admin/master/categories',
  '/admin/master/vehicle-types',
]);

const PAGE_META: Record<string, { title: string; breadcrumb: string }> = {
  '/admin/dashboard': { title: 'Dashboard', breadcrumb: 'Overview • Dashboard' },
  '/admin/reports': {
    title: 'Reports & Analytics',
    breadcrumb: 'Overview • Reports & Analytics',
  },
  '/admin/users': { title: 'Customers', breadcrumb: 'Overview • Customers' },
  '/admin/contacts': { title: 'Contact Messages', breadcrumb: 'Overview • Contacts' },
  '/admin/orders': { title: 'Orders', breadcrumb: 'Commerce • Orders' },
  '/admin/shipping': {
    title: 'Shipping & Shiprocket',
    breadcrumb: 'Commerce • Shipping',
  },
  '/admin/products': { title: 'Products', breadcrumb: 'Commerce • Products' },
  '/admin/discounts': { title: 'Discounts & Pricing', breadcrumb: 'Master • Discounts & Pricing' },
  '/admin/legal': { title: 'Terms & Conditions', breadcrumb: 'Master • Terms & Conditions' },
  '/admin/settings': { title: 'Settings', breadcrumb: 'System • Settings' },
  '/admin/master/products': {
    title: 'Product Management',
    breadcrumb: 'Master • Product Management • Product List',
  },
  '/admin/master/categories': {
    title: 'Category Master',
    breadcrumb: 'Master • Product Management • Category',
  },
  '/admin/master/catalogs': {
    title: 'Catalog Master',
    breadcrumb: 'Master • Catalog Master',
  },
  '/admin/master/shipping-charges': {
    title: 'Shipment Charges',
    breadcrumb: 'Master • Shipment Charges',
  },
  '/admin/master/vehicle-types': {
    title: 'Space Type Master',
    breadcrumb: 'Master • Product Management • Space Type',
  },
  '/admin/cms/banners': {
    title: 'Banners & Hero CMS',
    breadcrumb: 'Master • Banners & Hero CMS',
  },
  '/admin/cms/blogs': {
    title: 'Blogs & Guides CMS',
    breadcrumb: 'Master • Blogs & Guides CMS',
  },
  '/admin/cms/projects': {
    title: 'Portfolio Projects CMS',
    breadcrumb: 'Master • Portfolio Projects CMS',
  },
  '/admin/reviews': {
    title: 'Reviews Moderation',
    breadcrumb: 'Master • Reviews Moderation',
  },
  '/admin/custom-requests': {
    title: 'Custom Lighting Requests',
    breadcrumb: 'Master • Custom Requests',
  },
};

export function AdminLayout({ children }: AdminLayoutProps) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);
  const logout = useAuthStore((s) => s.logout);
  const theme = useStorefrontStore((s) => s.theme);
  const toggleTheme = useStorefrontStore((s) => s.toggleTheme);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMasterOrCmsRoute =
    pathname.startsWith('/admin/master') ||
    pathname.startsWith('/admin/cms') ||
    pathname === '/admin/legal' ||
    pathname === '/admin/discounts' ||
    pathname === '/admin/reviews' ||
    pathname === '/admin/custom-requests';

  const [masterOpen, setMasterOpen] = useState(() => isMasterOrCmsRoute);
  const [productMasterOpen, setProductMasterOpen] = useState(() =>
    PRODUCT_MASTER_PATHS.has(pathname),
  );

  useEffect(() => {
    if (isMasterOrCmsRoute) {
      setMasterOpen(true);
    }
    if (PRODUCT_MASTER_PATHS.has(pathname)) {
      setProductMasterOpen(true);
    }
  }, [isMasterOrCmsRoute, pathname]);

  useEffect(() => {
    if (
      pathname.startsWith('/admin/master') ||
      pathname === '/admin/legal' ||
      pathname === '/admin/discounts'
    ) {
      setMasterOpen(true);
    }
    if (PRODUCT_MASTER_PATHS.has(pathname)) {
      setProductMasterOpen(true);
    }
    setMobileOpen(false);
  }, [pathname]);

  const verifiedOnMount = useRef(false);

  useEffect(() => {
    if (!initialized) return;
    if (!user) {
      void navigate({ to: '/login', search: { redirect: '/admin/dashboard' } });
      return;
    }
    if (user.roleCode !== 1 && user.role !== 'admin') {
      void navigate({ to: '/' });
      return;
    }
    if (!verifiedOnMount.current) {
      verifiedOnMount.current = true;
      void refreshProfile().then((fresh) => {
        if (!fresh) {
          void navigate({ to: '/login', search: { redirect: '/admin/dashboard' } });
        } else if (fresh.roleCode !== 1 && fresh.role !== 'admin') {
          void navigate({ to: '/' });
        }
      });
    }
  }, [initialized, user?.id, user?.role, user?.roleCode, navigate, refreshProfile]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const filteredProductChildren = useMemo(() => {
    if (!isSearching) return productMasterChildren;
    if (
      'master'.includes(normalizedQuery) ||
      'product management'.includes(normalizedQuery)
    ) {
      return productMasterChildren;
    }
    return productMasterChildren.filter((item) =>
      item.label.toLowerCase().includes(normalizedQuery),
    );
  }, [isSearching, normalizedQuery]);

  const filteredDirectMasterItems = useMemo(() => {
    if (!isSearching) return masterDirectItems;
    if ('master'.includes(normalizedQuery)) return masterDirectItems;
    return masterDirectItems.filter((item) =>
      item.label.toLowerCase().includes(normalizedQuery),
    );
  }, [isSearching, normalizedQuery]);

  const hasMasterMatches =
    filteredProductChildren.length > 0 || filteredDirectMasterItems.length > 0;

  const filteredGroups = useMemo(() => {
    if (!isSearching) return navGroups;
    return navGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.label.toLowerCase().includes(normalizedQuery) ||
            g.label.toLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [isSearching, normalizedQuery]);

  if (!initialized || !user || (user.roleCode !== 1 && user.role !== 'admin')) {
    return (
      <div className="om-arc-app-shell">
        <aside className="om-arc-sidebar-desktop">
          <div className="om-arc-sidebar-inner" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
              <SkeletonBlock width={34} height={34} radius={8} tone="strong" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
                <SkeletonBlock width="70%" height={14} tone="strong" />
                <SkeletonBlock width="45%" height={10} tone="muted" />
              </div>
            </div>
            <SkeletonBlock width="100%" height={36} radius={10} tone="muted" style={{ marginBottom: '1.25rem' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {Array.from({ length: 8 }).map((_, idx) => (
                <SkeletonBlock key={idx} width="100%" height={36} radius={10} tone="muted" />
              ))}
            </div>
          </div>
        </aside>
        <div className="om-arc-main-col">
          <header className="om-arc-topbar">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <SkeletonBlock width={140} height={16} tone="strong" />
              <SkeletonBlock width={190} height={11} tone="muted" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <SkeletonBlock width={34} height={34} radius={8} tone="muted" />
              <SkeletonBlock width={150} height={36} radius={999} tone="muted" />
            </div>
          </header>
          <main className="om-arc-content-scroll">
            <div className="om-admin-content">
              <div className="portal-main">
                <PageSkeleton variant="table" />
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    showToast('Admin signed out');
    await navigate({ to: '/login' });
  };

  const pageMeta = PAGE_META[pathname] || {
    title: 'Admin Panel',
    breadcrumb: 'Admin',
  };

  const initials = (user.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="om-arc-sidebar-inner">
      <div className="om-arc-sidebar-brand">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
          <BrandLogo size="sm" />
          <div className="om-arc-brand-meta">ADMIN PORTAL</div>
        </div>
      </div>

      {/* Module Search Bar */}
      <div className="om-arc-search-wrap">
        <div className="om-arc-search-box">
          <Search size={14} className="om-arc-search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search modules..."
            className="om-arc-search-input"
            aria-label="Search admin modules"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="om-arc-search-clear"
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <nav className="om-arc-sidebar-nav" aria-label="Admin sidebar navigation">
        {filteredGroups.map((group) => (
          <div key={group.label} className="om-arc-nav-group">
            <div className="om-arc-group-label">{group.label}</div>
            <div className="om-arc-group-items">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`om-arc-nav-item${active ? ' active' : ''}`}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {hasMasterMatches && (
          <div className="om-arc-nav-group">
            <button
              type="button"
              onClick={() => setMasterOpen((o) => !o)}
              aria-expanded={masterOpen || isSearching}
              className={`om-arc-nav-item om-arc-master-btn${
                pathname.startsWith('/admin/master') ? ' active' : ''
              }`}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 11 }}>
                <Sliders size={17} />
                <span>CMS &amp; Masters</span>
              </span>
              <ChevronDown
                size={14}
                className={`om-arc-chevron${masterOpen || isSearching ? ' open' : ''}`}
              />
            </button>

            {(masterOpen || isSearching) && (
              <div className="om-arc-master-list">
                {filteredProductChildren.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setProductMasterOpen((o) => !o)}
                      aria-expanded={productMasterOpen || isSearching}
                      className={`om-arc-sub-item om-arc-sub-btn${
                        PRODUCT_MASTER_PATHS.has(pathname) ? ' active' : ''
                      }`}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 9,
                        }}
                      >
                        <Package size={14} />
                        <span>Product Masters</span>
                      </span>
                      <ChevronDown
                        size={13}
                        className={`om-arc-chevron${
                          productMasterOpen || isSearching ? ' open' : ''
                        }`}
                      />
                    </button>

                    {(productMasterOpen || isSearching) && (
                      <div className="om-arc-nested-list">
                        {filteredProductChildren.map((child) => {
                          const active = pathname === child.to;
                          return (
                            <Link
                              key={child.to}
                              to={child.to}
                              className={`om-arc-nested-item${
                                active ? ' active' : ''
                              }`}
                            >
                              <span className="om-arc-dot" aria-hidden="true" />
                              <span>{child.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {filteredDirectMasterItems.map((sub) => {
                  const Icon = sub.icon;
                  const active = pathname === sub.to;
                  return (
                    <Link
                      key={sub.to}
                      to={sub.to}
                      className={`om-arc-sub-item${active ? ' active' : ''}`}
                    >
                      <Icon size={14} />
                      <span>{sub.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>

      <div className="om-arc-sidebar-footer">
        <button
          type="button"
          className="om-arc-nav-item"
          onClick={handleLogout}
          style={{ color: '#ef4444' }}
        >
          <LogOut size={17} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="om-arc-app-shell">
      <aside className="om-arc-sidebar-desktop">{renderSidebarContent()}</aside>

      {mobileOpen && (
        <div
          className="om-arc-mobile-backdrop"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="om-arc-sidebar-mobile"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="om-arc-main-col">
        <header className="om-arc-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="om-arc-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', lineHeight: 1.2 }}>
                {pageMeta.title}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {pageMeta.breadcrumb}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <GlobalButton
              variant="secondary"
              size="sm"
              iconOnly
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title="Toggle Dark / Light Theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </GlobalButton>

            <div className="om-arc-user-chip">
              <span className="om-arc-user-avatar">{initials}</span>
              <div className="om-arc-user-meta">
                <div style={{ fontSize: '0.8rem', fontWeight: 700, lineHeight: 1.1 }}>
                  {user.name}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {user.email}
                </div>
              </div>
              <GlobalBadge tone="accent">ADMIN</GlobalBadge>
            </div>
          </div>
        </header>

        <main className="om-arc-content-scroll">
          <div className="om-admin-content">
            <div key={pathname} className="portal-main om-page-fade-in">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
