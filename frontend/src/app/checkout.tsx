import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { CheckoutPageView } from '@/features/checkout/CheckoutPageView';

export const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/checkout',
  component: CheckoutPageView,
});
