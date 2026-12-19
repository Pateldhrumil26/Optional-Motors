import { Link, createRouter } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { aboutRoute } from '@/app/about';
import {
  accountAddressesRoute,
  accountChangePasswordRoute,
  accountIndexRoute,
  accountOrderDetailRoute,
  accountOrdersRoute,
  accountProfileRoute,
} from '@/app/account';
import {
  adminContactsRoute,
  adminDashboardRoute,
  adminDiscountsRoute,
  adminIndexRoute,
  adminLegalRoute,
  adminLoginRoute,
  adminMasterCatalogsRoute,
  adminMasterCategoriesRoute,
  adminMasterProductsRoute,
  adminMasterShippingChargesRoute,
  adminMasterVehicleTypesRoute,
  adminOrdersRoute,
  adminProductsRoute,
  adminReportsRoute,
  adminSettingsRoute,
  adminShippingRoute,
  adminUsersRoute,
} from '@/app/admin';
import { cartRoute } from '@/app/cart';
import { catalogDetailRoute, catalogRoute } from '@/app/catalog';
import { checkoutRoute } from '@/app/checkout';
import { contactRoute } from '@/app/contact';
import { forgotPasswordRoute } from '@/app/forgot-password';
import { indexRoute } from '@/app/index';
import { legalDetailRoute, legalIndexRoute } from '@/app/legal';
import { loginRoute } from '@/app/login';
import { paymentRoute } from '@/app/payment';
import { productDetailRoute, productsRoute } from '@/app/products';
import { registerRoute } from '@/app/register';
import { resetPasswordRoute } from '@/app/reset-password';
import { verifyEmailRoute } from '@/app/verify-email';
import { verifyOtpRoute } from '@/app/verify-otp';
import { GlobalButton, GlobalCard } from '@/components/ui';

const routeTree = rootRoute.addChildren([
  indexRoute,
  productsRoute,
  productDetailRoute,
  catalogRoute,
  catalogDetailRoute,
  cartRoute,
  checkoutRoute,
  paymentRoute,
  aboutRoute,
  contactRoute,
  legalIndexRoute,
  legalDetailRoute,
  loginRoute,
  registerRoute,
  verifyOtpRoute,
  forgotPasswordRoute,
  resetPasswordRoute,
  verifyEmailRoute,
  accountIndexRoute,
  accountProfileRoute,
  accountOrdersRoute,
  accountOrderDetailRoute,
  accountAddressesRoute,
  accountChangePasswordRoute,
  adminIndexRoute,
  adminLoginRoute,
  adminDashboardRoute,
  adminDiscountsRoute,
  adminUsersRoute,
  adminOrdersRoute,
  adminShippingRoute,
  adminContactsRoute,
  adminProductsRoute,
  adminReportsRoute,
  adminSettingsRoute,
  adminLegalRoute,
  adminMasterProductsRoute,
  adminMasterCategoriesRoute,
  adminMasterCatalogsRoute,
  adminMasterShippingChargesRoute,
  adminMasterVehicleTypesRoute,
]);

function NotFoundView() {
  return (
    <div className="auth-page">
      <div className="auth-card-wrap">
        <GlobalCard variant="basic" padding="lg">
          <div className="auth-header">
            <h1>404 — Page Not Found</h1>
            <p>The page you requested does not exist or has moved.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <Link to="/">
              <GlobalButton variant="primary">Go to Storefront</GlobalButton>
            </Link>
            <Link to="/admin">
              <GlobalButton variant="outline">Admin ERP</GlobalButton>
            </Link>
          </div>
        </GlobalCard>
      </div>
    </div>
  );
}

export const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFoundView,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
