import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { CartPageView } from '@/features/cart/CartPageView';

export const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPageView,
});
