import { createRoute } from '@tanstack/react-router';
import { rootRoute } from '@/app/__root';
import { PaymentPageView } from '@/features/checkout/PaymentPageView';

export const paymentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment/$orderId',
  component: function PaymentPage() {
    const { orderId } = paymentRoute.useParams();
    return <PaymentPageView orderId={orderId} />;
  },
});
