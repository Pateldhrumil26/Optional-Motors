import { Link } from '@tanstack/react-router';
import { ArrowLeft, Copy, ExternalLink, RefreshCw, Truck, XCircle } from 'lucide-react';
import { OrderItemsTable } from '@/components/common/OrderItemsTable';
import { useEffect, useState } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  Skeleton,
} from '@/components/ui';
import {
  cancelMyOrderApi,
  fetchOrderDetailApi,
} from '@/services/account.service';
import { trackOrderShipmentApi } from '@/services/shipping.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CreatedOrder } from '@/types';
import { formatCurrency } from '@/utils/format';

interface OrderDetailViewProps {
  orderId: string;
}

export function OrderDetailView({ orderId }: OrderDetailViewProps) {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    void fetchOrderDetailApi(orderId)
      .then((res) => setOrder(res))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Could not load order details',
        ),
      )
      .finally(() => setLoading(false));

    const handleFocus = () => {
      void fetchOrderDetailApi(orderId)
        .then((res) => setOrder(res))
        .catch(() => {});
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [orderId]);

  const handleTrackOrder = async () => {
    if (!order) return;
    setTrackingLoading(true);
    try {
      const [res, refreshed] = await Promise.all([
        trackOrderShipmentApi(order.id),
        fetchOrderDetailApi(orderId).catch(() => null),
      ]);
      setOrder((prev) => {
        const base = refreshed || prev;
        if (!base) return prev;
        return {
          ...base,
          orderStatus: (res.orderStatus as CreatedOrder['orderStatus']) || base.orderStatus,
          shippingDetails: {
            ...base.shippingDetails,
            trackingStatus: res.trackingStatus,
            trackingId:
              res.trackingId ||
              res.awbCode ||
              base.shippingDetails?.trackingId,
            awbCode: res.awbCode || base.shippingDetails?.awbCode,
            courierName: res.courierName || base.shippingDetails?.courierName,
            estimatedDeliveryDate:
              res.estimatedDeliveryDate ||
              base.shippingDetails?.estimatedDeliveryDate,
            trackingUrl: res.trackingUrl || base.shippingDetails?.trackingUrl,
            trackingHistory: res.trackingHistory,
          },
        };
      });
      showToast(`Shipment status: ${res.trackingStatus}`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to fetch live tracking',
      );
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const updated = await cancelMyOrderApi(order.id);
      setOrder(updated);
      showToast(`Order ${order.orderNumber} cancelled`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <Skeleton height="320px" />;
  }

  if (error || !order) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <GlobalAlert tone="danger">{error || 'Order not found'}</GlobalAlert>
        <Link to="/account/orders">
          <GlobalButton variant="outline">
            <ArrowLeft size={15} /> Back to My Orders
          </GlobalButton>
        </Link>
      </div>
    );
  }

  const trackingCode =
    order.shippingDetails?.trackingId || order.shippingDetails?.awbCode || '';

  const handleCopyTracking = () => {
    if (!trackingCode) return;
    void navigator.clipboard?.writeText(trackingCode);
    showToast(`Tracking ID ${trackingCode} copied`);
  };

  return (
    <>
      <GlobalBreadcrumbs
        items={[
          { label: 'My Account', href: '/account/profile' },
          { label: 'My Orders', href: '/account/orders' },
          { label: order.orderNumber },
        ]}
      />

      <div className="portal-page-header">
        <div>
          <h1>Order {order.orderNumber}</h1>
          <p>
            Placed on{' '}
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString('en-IN')
              : '—'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {order.paymentMethod === 'RAZORPAY' &&
            order.paymentStatus === 'Pending' && (
              <Link to="/payment/$orderId" params={{ orderId: order.id }}>
                <GlobalButton variant="primary" size="sm">
                  Complete Payment
                </GlobalButton>
              </Link>
            )}
          {['Pending', 'Confirmed', 'Processing'].includes(
            order.orderStatus,
          ) && (
            <GlobalButton
              variant="danger"
              size="sm"
              loading={cancelling}
              onClick={handleCancel}
            >
              <XCircle size={14} /> Cancel Order
            </GlobalButton>
          )}
          <Link to="/account/orders">
            <GlobalButton variant="outline" size="sm">
              <ArrowLeft size={14} /> All Orders
            </GlobalButton>
          </Link>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <GlobalBadge
          tone={
            order.orderStatus === 'Delivered'
              ? 'success'
              : order.orderStatus === 'Cancelled' ||
                  order.orderStatus === 'Returned'
                ? 'danger'
                : 'info'
          }
        >
          Order Status: {order.orderStatus}
        </GlobalBadge>
        <GlobalBadge
          tone={
            order.paymentStatus === 'Paid'
              ? 'success'
              : order.paymentStatus === 'Failed'
                ? 'danger'
                : 'warning'
          }
        >
          Payment ({order.paymentMethod}): {order.paymentStatus}
        </GlobalBadge>
        {trackingCode && (
          <GlobalBadge tone="accent">
            Tracking ID: {trackingCode}
          </GlobalBadge>
        )}
      </div>

      <div className="form-row">
        <GlobalCard variant="info" padding="md">
          <h4 style={{ marginBottom: '0.5rem' }}>Delivery Address</h4>
          <p style={{ fontWeight: 600 }}>{order.customer.name}</p>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {order.customer.address}, {order.customer.city},{' '}
            {order.customer.state} - {order.customer.pin}
          </p>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            {order.customer.mobile} • {order.customer.email}
          </p>
        </GlobalCard>

        <GlobalCard variant="info" padding="md">
          <h4 style={{ marginBottom: '0.65rem' }}>Payment Summary</h4>
          <div className="summary-totals" style={{ borderTop: 'none', paddingTop: 0 }}>
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {(order.discount ?? 0) > 0 && (
              <div className="total-row" style={{ color: '#22c55e' }}>
                <span>
                  Discount{order.couponCode ? ` (${order.couponCode})` : ''}
                </span>
                <span>-{formatCurrency(order.discount || 0)}</span>
              </div>
            )}
            <div className="total-row">
              <span>Shipping</span>
              <span>
                {order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}
              </span>
            </div>
            <div className="total-row grand-total">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </GlobalCard>
      </div>

      <GlobalCard variant="basic" padding="md">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '0.75rem',
          }}
        >
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', margin: 0 }}>
            <Truck size={18} /> Shipment &amp; Live Tracking
          </h4>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <GlobalButton
              type="button"
              variant="secondary"
              size="sm"
              loading={trackingLoading}
              onClick={handleTrackOrder}
            >
              <RefreshCw size={14} /> Track Order
            </GlobalButton>
            {order.shippingDetails?.trackingUrl && (
              <a
                href={order.shippingDetails.trackingUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                Courier Link <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '0.75rem',
            fontSize: '0.86rem',
            marginBottom:
              order.shippingDetails?.trackingHistory &&
              order.shippingDetails.trackingHistory.length > 0
                ? '1rem'
                : 0,
          }}
        >
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Live Status</span>
            <strong>
              {order.shippingDetails?.trackingStatus || order.orderStatus}
            </strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Courier</span>
            <strong>{order.shippingDetails?.courierName || 'To be assigned'}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>
              Tracking ID
            </span>
            {trackingCode ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--accent)', fontFamily: 'monospace', fontSize: '0.92rem' }}>
                  {trackingCode}
                </strong>
                <button
                  type="button"
                  onClick={handleCopyTracking}
                  title="Copy Tracking ID"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                  }}
                >
                  <Copy size={11} /> Copy
                </button>
              </div>
            ) : (
              <strong>Pending dispatch</strong>
            )}
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Est. Delivery</span>
            <strong>{order.shippingDetails?.estimatedDeliveryDate || '—'}</strong>
          </div>
        </div>

        {order.shippingDetails?.trackingHistory &&
          order.shippingDetails.trackingHistory.length > 0 && (
            <div className="order-timeline">
              {order.shippingDetails.trackingHistory.map((ev, idx) => (
                <div key={ev.eventKey || idx} className="order-timeline-item">
                  <strong style={{ fontSize: '0.9rem' }}>{ev.status}</strong>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {ev.activity}
                    {ev.location ? ` · ${ev.location}` : ''}
                  </p>
                  <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {new Date(ev.date).toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          )}
      </GlobalCard>

      <GlobalCard variant="basic" padding="md">
        <h4 style={{ marginBottom: '0.75rem' }}>Items Ordered</h4>
        <OrderItemsTable items={order.items} />
      </GlobalCard>

      {order.statusHistory && order.statusHistory.length > 0 && (
        <GlobalCard variant="basic" padding="md">
          <h4 style={{ marginBottom: '0.75rem' }}>Order Tracking Timeline</h4>
          <div className="order-timeline">
            {order.statusHistory.map((step, idx) => (
              <div key={idx} className="order-timeline-item">
                <strong style={{ fontSize: '0.92rem' }}>{step.status}</strong>
                {step.note && (
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {step.note}
                  </p>
                )}
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {new Date(step.updatedAt).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        </GlobalCard>
      )}
    </>
  );
}
