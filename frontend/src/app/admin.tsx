import { createRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { rootRoute } from '@/app/__root';
import { Spinner } from '@/components/ui';
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { AdminLayout } from '@/features/admin/AdminLayout';
import { AdminSettings } from '@/features/admin/AdminSettings';
import { CatalogMasterManager } from '@/features/admin/CatalogMasterManager';
import { ContactMessages } from '@/features/admin/ContactMessages';
import { CustomerManagement } from '@/features/admin/CustomerManagement';
import { DiscountManagement } from '@/features/admin/DiscountManagement';
import { GenericMasterManager } from '@/features/admin/GenericMasterManager';
import { LegalManagement } from '@/features/admin/LegalManagement';
import { OrderManagement } from '@/features/admin/OrderManagement';
import { ProductManagement } from '@/features/admin/ProductManagement';
import { ReportsAnalytics } from '@/features/admin/ReportsAnalytics';
import { ShippingChargeMaster } from '@/features/admin/ShippingChargeMaster';
import { ShippingManagement } from '@/features/admin/ShippingManagement';
import { useAuthStore } from '@/store/useAuthStore';

export const adminIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: function AdminIndexRedirect() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const initialized = useAuthStore((s) => s.initialized);

    useEffect(() => {
      if (!initialized) return;
      if (user?.roleCode === 1 || user?.role === 'admin') {
        void navigate({ to: '/admin/dashboard' });
      } else {
        void navigate({ to: '/login', search: { redirect: '/admin/dashboard' } });
      }
    }, [initialized, user, navigate]);

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Spinner size={34} />
      </div>
    );
  },
});

export const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/login',
  component: function AdminLoginRedirect() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const initialized = useAuthStore((s) => s.initialized);

    useEffect(() => {
      if (!initialized) return;
      if (user?.roleCode === 1 || user?.role === 'admin') {
        void navigate({ to: '/admin/dashboard' });
      } else {
        void navigate({ to: '/login', search: { redirect: '/admin/dashboard' } });
      }
    }, [initialized, user, navigate]);

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Spinner size={34} />
      </div>
    );
  },
});

export const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/dashboard',
  component: () => (
    <AdminLayout>
      <AdminDashboard />
    </AdminLayout>
  ),
});

export const adminReportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/reports',
  component: () => (
    <AdminLayout>
      <ReportsAnalytics />
    </AdminLayout>
  ),
});

export const adminUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/users',
  component: () => (
    <AdminLayout>
      <CustomerManagement />
    </AdminLayout>
  ),
});

export const adminContactsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/contacts',
  component: () => (
    <AdminLayout>
      <ContactMessages />
    </AdminLayout>
  ),
});

export const adminOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/orders',
  component: () => (
    <AdminLayout>
      <OrderManagement />
    </AdminLayout>
  ),
});

export const adminProductsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/products',
  component: () => (
    <AdminLayout>
      <ProductManagement />
    </AdminLayout>
  ),
});

export const adminDiscountsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/discounts',
  component: () => (
    <AdminLayout>
      <DiscountManagement />
    </AdminLayout>
  ),
});

export const adminSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/settings',
  component: () => (
    <AdminLayout>
      <AdminSettings />
    </AdminLayout>
  ),
});

export const adminMasterProductsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/master/products',
  component: () => (
    <AdminLayout>
      <ProductManagement />
    </AdminLayout>
  ),
});

export const adminMasterCategoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/master/categories',
  component: () => (
    <AdminLayout>
      <GenericMasterManager type="categories" />
    </AdminLayout>
  ),
});

export const adminMasterCatalogsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/master/catalogs',
  component: () => (
    <AdminLayout>
      <CatalogMasterManager />
    </AdminLayout>
  ),
});

export const adminMasterShippingChargesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/master/shipping-charges',
  component: () => (
    <AdminLayout>
      <ShippingChargeMaster />
    </AdminLayout>
  ),
});

export const adminMasterVehicleTypesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/master/vehicle-types',
  component: () => (
    <AdminLayout>
      <GenericMasterManager type="vehicle-types" />
    </AdminLayout>
  ),
});

export const adminShippingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/shipping',
  component: () => (
    <AdminLayout>
      <ShippingManagement />
    </AdminLayout>
  ),
});

export const adminLegalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/legal',
  component: () => (
    <AdminLayout>
      <LegalManagement />
    </AdminLayout>
  ),
});
