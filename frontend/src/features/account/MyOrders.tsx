import { Link } from '@tanstack/react-router';
import { Eye, Truck, XCircle } from 'lucide-react';
import { OrderItemsTable } from '@/components/common/OrderItemsTable';
import { useEffect, useState } from 'react';
import {
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalModal,
  GlobalTable,
  type TableColumn,
} from '@/components/ui';
import {
  cancelMyOrderApi,
  fetchMyOrdersApi,
} from '@/services/account.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CreatedOrder } from '@/types';
import { formatCurrency } from '@/utils/format';

function getOrderBadgeVariant(status: string) {
  if (status === 'Delivered') return 'success';
  if (status === 'Cancelled' || status === 'Returned') return 'danger';
  if (status === 'Shipped' || status === 'Out for Delivery') return 'info';
  return 'warning';
}

function getPaymentBadgeVariant(status: string) {
  if (status === 'Paid') return 'success';
  if (status === 'Failed') return 'danger';
  if (status === 'Refunded') return 'info';
  return 'warning';
}

export function MyOrders() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [orders, setOrders] = useState<CreatedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<CreatedOrder | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetchMyOrdersApi(1, 50);
      setOrders(res.items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const handleCancelOrder = async (order: CreatedOrder) => {
    setCancellingId(order.id);
    try {
      const updated = await cancelMyOrderApi(order.id);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      if (selectedOrder?.id === updated.id) {
        setSelectedOrder(updated);
      }
      showToast(`Order ${order.orderNumber} cancelled`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not cancel this order',
      );
    } finally {
      setCancellingId(null);
    }
  };

  const columns: TableColumn<CreatedOrder>[] = [
    {
      key: 'orderNumber',
      header: 'Order ID',
      sortable: true,
      render: (row) => <strong>{row.orderNumber}</strong>,
    },
    {
      key: 'createdAt',
      header: 'Order Date',
      sortable: true,
      render: (row) =>
        row.createdAt
          ? new Date(row.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '—',
    },
    {
      key: 'items',
      header: 'Items',
      render: (row) =>
        `${row.items.reduce((sum, i) => sum + i.qty, 0)} item(s)`,
    },
    {
      key: 'total',
      header: 'Total',
      sortable: true,
      render: (row) => <strong>{formatCurrency(row.total)}</strong>,
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      render: (row) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ fontSize: '0.82rem' }}>{row.paymentMethod}</span>
          <GlobalBadge tone={getPaymentBadgeVariant(row.paymentStatus)}>
            {row.paymentStatus}
          </GlobalBadge>
        </div>
      ),
    },
    {
      key: 'orderStatus',
      header: 'Order & Shipment',
      render: (row) => {
        const trackingCode =
          row.shippingDetails?.trackingId || row.shippingDetails?.awbCode;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
            <GlobalBadge tone={getOrderBadgeVariant(row.orderStatus)}>
              {row.orderStatus}
            </GlobalBadge>
            {trackingCode && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Tracking ID:{' '}
                <strong style={{ color: 'var(--accent)', fontFamily: 'monospace' }}>
                  {trackingCode}
                </strong>
              </span>
            )}
            {row.shippingDetails?.trackingStatus && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {row.shippingDetails.trackingStatus}
                {row.shippingDetails.courierName
                  ? ` · ${row.shippingDetails.courierName}`
                  : ''}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const hasTracking = Boolean(
          row.shippingDetails?.trackingId || row.shippingDetails?.awbCode,
        );
        return (
          <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
            <Link to="/account/orders/$orderId" params={{ orderId: row.id }}>
              <GlobalButton variant="outline" size="sm">
                {hasTracking ? (
                  <>
                    <Truck size={14} /> Track Order
                  </>
                ) : (
                  <>
                    <Eye size={14} /> View
                  </>
                )}
              </GlobalButton>
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>My Orders</h1>
          <p>Track your shipments, view receipts, and check order status.</p>
        </div>
      </div>

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          columns={columns}
          data={orders}
          loading={loading}
          emptyMessage="No orders yet. Once you place an order on Saturn Light, it will appear here."
          searchable
          searchPlaceholder="Search by order number..."
          pageSize={10}
        />
      </GlobalCard>

      <GlobalModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Order ${selectedOrder.orderNumber}`
            : 'Order Details'
        }
        size="lg"
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="auth-row-between">
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <GlobalBadge
                  tone={getOrderBadgeVariant(selectedOrder.orderStatus)}
                >
                  Order: {selectedOrder.orderStatus}
                </GlobalBadge>
                <GlobalBadge
                  tone={getPaymentBadgeVariant(selectedOrder.paymentStatus)}
                >
                  Payment ({selectedOrder.paymentMethod}):{' '}
                  {selectedOrder.paymentStatus}
                </GlobalBadge>
                {(selectedOrder.shippingDetails?.trackingId ||
                  selectedOrder.shippingDetails?.awbCode) && (
                  <GlobalBadge tone="accent">
                    Tracking ID:{' '}
                    {selectedOrder.shippingDetails?.trackingId ||
                      selectedOrder.shippingDetails?.awbCode}
                  </GlobalBadge>
                )}
              </div>

              {['Pending', 'Confirmed', 'Processing'].includes(
                selectedOrder.orderStatus,
              ) && (
                <GlobalButton
                  variant="danger"
                  size="sm"
                  loading={cancellingId === selectedOrder.id}
                  onClick={() => handleCancelOrder(selectedOrder)}
                >
                  <XCircle size={14} /> Cancel Order
                </GlobalButton>
              )}
            </div>

            <div className="form-row">
              <GlobalCard variant="info" padding="md">
                <h4 style={{ marginBottom: '0.5rem' }}>Delivery Address</h4>
                <p style={{ fontWeight: 600 }}>{selectedOrder.customer.name}</p>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {selectedOrder.customer.address}, {selectedOrder.customer.city},{' '}
                  {selectedOrder.customer.state} - {selectedOrder.customer.pin}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Phone: {selectedOrder.customer.mobile} •{' '}
                  {selectedOrder.customer.email}
                </p>
              </GlobalCard>

              <GlobalCard variant="info" padding="md">
                <h4 style={{ marginBottom: '0.5rem' }}>Order Summary</h4>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping</span>
                  <span>
                    {selectedOrder.shipping === 0
                      ? 'FREE'
                      : formatCurrency(selectedOrder.shipping)}
                  </span>
                </div>
                <div className="summary-row summary-total">
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.total)}</span>
                </div>
              </GlobalCard>
            </div>

            <div>
              <h4 style={{ marginBottom: '0.5rem' }}>Items Ordered</h4>
              <OrderItemsTable items={selectedOrder.items} />
            </div>

            {selectedOrder.statusHistory &&
              selectedOrder.statusHistory.length > 0 && (
                <div>
                  <h4 style={{ marginBottom: '0.65rem' }}>Order Tracking Timeline</h4>
                  <div className="order-timeline">
                    {selectedOrder.statusHistory.map((step, idx) => (
                      <div key={idx} className="order-timeline-item">
                        <strong style={{ fontSize: '0.92rem' }}>
                          {step.status}
                        </strong>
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
                </div>
              )}
          </div>
        )}
      </GlobalModal>
    </>
  );
}
