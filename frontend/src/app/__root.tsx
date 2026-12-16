import { Outlet, createRootRoute, useRouterState } from '@tanstack/react-router';
import { useEffect } from 'react';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { CheckoutModal } from '@/components/checkout/CheckoutModal';
import { Toast } from '@/components/common/Toast';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';

function RootLayout() {
  const initTheme = useStorefrontStore((s) => s.initTheme);
  const loadSiteMasters = useStorefrontStore((s) => s.loadSiteMasters);
  const initAuth = useAuthStore((s) => s.initAuth);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    initTheme();
    void initAuth();
    void loadSiteMasters();
  }, [initTheme, initAuth, loadSiteMasters]);

  const isDedicatedAdminPanel =
    pathname === '/admin' || pathname.startsWith('/admin/');

  if (isDedicatedAdminPanel) {
    return (
      <>
        <Outlet />
        <Toast />
      </>
    );
  }

  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <Toast />
    </>
  );
}

export const rootRoute = createRootRoute({
  component: RootLayout,
});
