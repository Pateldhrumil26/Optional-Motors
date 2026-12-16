import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { AccountLayout } from '@/features/account/AccountLayout';
import { AddressManagement } from '@/features/account/AddressManagement';
import { ChangePasswordForm } from '@/features/account/ChangePasswordForm';
import { MyOrders } from '@/features/account/MyOrders';
import { MyProfile } from '@/features/account/MyProfile';
import { OrderDetailView } from '@/features/account/OrderDetailView';

export const accountIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account',
  component: () => (
    <AccountLayout>
      <MyProfile />
    </AccountLayout>
  ),
});

export const accountProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account/profile',
  component: () => (
    <AccountLayout>
      <MyProfile />
    </AccountLayout>
  ),
});

export const accountOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account/orders',
  component: () => (
    <AccountLayout>
      <MyOrders />
    </AccountLayout>
  ),
});

export const accountOrderDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account/orders/$orderId',
  component: function AccountOrderDetailPage() {
    const { orderId } = accountOrderDetailRoute.useParams();
    return (
      <AccountLayout hideSidebar>
        <OrderDetailView orderId={orderId} />
      </AccountLayout>
    );
  },
});

export const accountAddressesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account/addresses',
  component: () => (
    <AccountLayout>
      <AddressManagement />
    </AccountLayout>
  ),
});

export const accountChangePasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account/change-password',
  component: () => (
    <AccountLayout>
      <ChangePasswordForm />
    </AccountLayout>
  ),
});
