import { Link, useNavigate } from '@tanstack/react-router';
import { CreditCard, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  Spinner,
} from '@/components/ui';
import { fetchOrderDetailApi } from '@/services/account.service';
import {
  fetchRazorpayConfig,
  verifyOrderPayment,
} from '@/services/storefront.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CreatedOrder } from '@/types';
import { formatCurrency } from '@/utils/format';
import { openRazorpayCheckout } from '@/utils/razorpay';

interface PaymentPageViewProps {
  orderId: string;
}

export function PaymentPageView({ orderId }: PaymentPageViewProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (initialized && !user) {
      void navigate({
        to: '/login',
        search: { redirect: `/payment/${orderId}` },
      });
    }
  }, [initialized, user, navigate, orderId]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    void fetchOrderDetailApi(orderId)
      .then((res) => setOrder(res))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Could not load order'),
      )
      .finally(() => setLoading(false));
  }, [user, orderId]);

  const handlePayWithRazorpay = async () => {
    if (!order?.paymentDetails?.razorpayOrderId) {
      setError('Razorpay order reference is missing for this order.');
      return;
    }

    setPaying(true);
    setError(null);
    try {
      const rzpConfig = await fetchRazorpayConfig();
      const paymentRes = await openRazorpayCheckout({
        keyId: rzpConfig.keyId,
        razorpayOrderId: order.paymentDetails.razorpayOrderId,
        amountInRupees: order.total,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || user?.name,
        customerEmail: order.customer?.email || user?.email,
        customerPhone: order.customer?.mobile || user?.phone,
      });

      const updated = await verifyOrderPayment(order.id, {
        razorpayOrderId: paymentRes.razorpay_order_id,
        razorpayPaymentId: paymentRes.razorpay_payment_id,
        razorpaySignature: paymentRes.razorpay_signature,
      });

      setOrder(updated);
      showToast('Payment verified on server! Order confirmed.');
      await navigate({
        to: '/account/orders/$orderId',
        params: { orderId: updated.id },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Payment could not be completed',
      );
    } finally {
      setPaying(false);
    }
  };

  if (!initialized || loading) {
    return (
      <section className="section">
        <div
          className="container"
          style={{ display: 'flex', justifyContent: 'center', padding: '2.5rem 0' }}
        >
          <Spinner size={34} />
        </div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="section">
        <div className="container">
          <GlobalAlert tone="danger">{error || 'Order not found'}</GlobalAlert>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '760px' }}>
        <GlobalBreadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'My Orders', href: '/account/orders' },
            { label: `Payment (${order.orderNumber})` },
          ]}
        />

        <GlobalCard
          variant="basic"
          padding="lg"
          className="om-fade-up"
          style={{ marginTop: '1rem' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              color: 'var(--accent)',
              marginBottom: '0.5rem',
            }}
          >
            <ShieldCheck size={22} />
            <h1 style={{ fontSize: '1.6rem' }}>
              Complete Payment — {order.orderNumber}
            </h1>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              marginBottom: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <GlobalBadge tone="info">Method: {order.paymentMethod}</GlobalBadge>
            <GlobalBadge
              tone={order.paymentStatus === 'Paid' ? 'success' : 'warning'}
            >
              Payment Status: {order.paymentStatus}
            </GlobalBadge>
            <GlobalBadge tone="accent">
              Amount: {formatCurrency(order.total)}
            </GlobalBadge>
          </div>

          {error && (
            <div style={{ marginBottom: '1rem' }}>
              <GlobalAlert tone="danger">{error}</GlobalAlert>
            </div>
          )}

          {order.paymentStatus === 'Paid' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <GlobalAlert tone="success" title="Payment Verified">
                Your payment has been verified securely and your order is confirmed.
              </GlobalAlert>
              <Link
                to="/account/orders/$orderId"
                params={{ orderId: order.id }}
              >
                <GlobalButton variant="primary">View Order Details</GlobalButton>
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <GlobalAlert tone="info" title="Razorpay Secure Checkout">
                Click <strong>Pay Now with Razorpay</strong> to complete your{' '}
                <strong>{formatCurrency(order.total)}</strong> payment via UPI,
                Card, NetBanking, or Wallet.
              </GlobalAlert>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <GlobalButton
                  type="button"
                  variant="primary"
                  loading={paying}
                  onClick={() => void handlePayWithRazorpay()}
                >
                  <CreditCard size={16} /> Pay Now with Razorpay
                </GlobalButton>
                <Link
                  to="/account/orders/$orderId"
                  params={{ orderId: order.id }}
                >
                  <GlobalButton type="button" variant="outline">
                    View Order Status
                  </GlobalButton>
                </Link>
              </div>
            </div>
          )}
        </GlobalCard>
      </div>
    </section>
  );
}
