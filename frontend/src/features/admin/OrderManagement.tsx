import { Eye } from 'lucide-react';
import { OrderItemsTable } from '@/components/common/OrderItemsTable';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ActionMenu,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalDatePicker,
  GlobalInput,
  GlobalModal,
  GlobalPagination,
  GlobalSelect,
  GlobalTable,
  type TableColumn,
} from '@/components/ui';
import {
  fetchAdminOrdersApi,
  updateAdminOrderStatusApi,
} from '@/services/admin.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CreatedOrder, OrderStatus, PaymentStatus } from '@/types';
import { formatCurrency } from '@/utils/format';

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Returned',
];

const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = [
  'Pending',
  'Paid',
  'Failed',
  'Refunded',
];

export function OrderManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [orders, setOrders] = useState<CreatedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [search, setSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('All');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<CreatedOrder | null>(null);
  const [nextOrderStatus, setNextOrderStatus] =
    useState<OrderStatus>('Confirmed');
  const [nextPaymentStatus, setNextPaymentStatus] =
    useState<PaymentStatus>('Pending');
  const [trackingId, setTrackingId] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminOrdersApi({
        page,
        limit: 12,
        q: search.trim() || undefined,
        orderStatus: orderStatusFilter,
        paymentMethod: paymentMethodFilter,
        paymentStatus: paymentStatusFilter,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      setOrders(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotalCount(res.pagination.total);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [
    page,
    search,
    orderStatusFilter,
    paymentMethodFilter,
    paymentStatusFilter,
    dateFrom,
    dateTo,
    showToast,
  ]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const openOrderModal = (order: CreatedOrder) => {
    setSelectedOrder(order);
    setNextOrderStatus(order.orderStatus);
    setNextPaymentStatus(order.paymentStatus);
    setTrackingId(
      order.shippingDetails?.trackingId || order.shippingDetails?.awbCode || '',
    );
    setStatusNote('');
  };

  const handleUpdateStatus = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const updated = await updateAdminOrderStatusApi(selectedOrder.id, {
        orderStatus: nextOrderStatus,
        trackingId: trackingId.trim(),
        note: statusNote.trim() || undefined,
      });
      setSelectedOrder(updated);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setTrackingId(
        updated.shippingDetails?.trackingId ||
          updated.shippingDetails?.awbCode ||
          '',
      );
      setStatusNote('');
      showToast(`Order ${updated.orderNumber} updated`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update order');
    } finally {
      setUpdating(false);
    }
  };

  const columns: TableColumn<CreatedOrder>[] = [
    {
      key: 'orderNumber',
      header: 'Order ID',
      render: (r) => <strong>{r.orderNumber}</strong>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.customer.name}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {r.customer.email}
          </div>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Products & Qty',
      render: (r) => (
        <div style={{ fontSize: '0.84rem' }}>
          {r.items.map((i) => `${i.name} (×${i.qty})`).join(', ')}
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total Amount',
      render: (r) => <strong>{formatCurrency(r.total)}</strong>,
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      render: (r) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <span style={{ fontSize: '0.8rem' }}>{r.paymentMethod}</span>
          <GlobalBadge
            tone={
              r.paymentStatus === 'Paid'
                ? 'success'
                : r.paymentStatus === 'Failed'
                  ? 'danger'
                  : 'warning'
            }
          >
            {r.paymentStatus}
          </GlobalBadge>
        </div>
      ),
    },
    {
      key: 'orderStatus',
      header: 'Order Status',
      render: (r) => {
        const trk =
          r.shippingDetails?.trackingId || r.shippingDetails?.awbCode;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.22rem', alignItems: 'flex-start' }}>
            <GlobalBadge
              tone={
                r.orderStatus === 'Delivered'
                  ? 'success'
                  : r.orderStatus === 'Cancelled' || r.orderStatus === 'Returned'
                    ? 'danger'
                    : 'info'
              }
            >
              {r.orderStatus}
            </GlobalBadge>
            {trk && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Tracking: <strong style={{ color: 'var(--text-primary)' }}>{trk}</strong>
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'Order Date',
      render: (r) =>
        r.createdAt
          ? new Date(r.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <ActionMenu
          items={[
            {
              label: 'Manage Order',
              icon: <Eye size={14} />,
              onClick: () => openOrderModal(r),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>Order Management</h1>
          <p>Monitor and manage all customer purchases ({totalCount} orders).</p>
        </div>
      </div>

      <GlobalCard variant="basic" padding="md">
        <div className="toolbar-grid" style={{ marginBottom: '1rem' }}>
          <div className="toolbar-field">
            <GlobalInput
              id="ordSearch"
              label="Search Orders"
              placeholder="Order ID, Tracking ID, customer name, email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ minWidth: '165px' }}>
            <GlobalSelect
              id="ordStatusFilter"
              label="Order Status"
              value={orderStatusFilter}
              onChange={(e) => {
                setOrderStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: 'All Statuses' },
                ...ORDER_STATUS_OPTIONS.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>
          <div style={{ minWidth: '140px' }}>
            <GlobalSelect
              id="payMethodFilter"
              label="Payment Method"
              value={paymentMethodFilter}
              onChange={(e) => {
                setPaymentMethodFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: 'All Methods' },
                { value: 'COD', label: 'COD' },
                { value: 'RAZORPAY', label: 'RAZORPAY' },
              ]}
            />
          </div>
          <div style={{ minWidth: '140px' }}>
            <GlobalSelect
              id="payStatusFilter"
              label="Payment Status"
              value={paymentStatusFilter}
              onChange={(e) => {
                setPaymentStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: 'All' },
                ...PAYMENT_STATUS_OPTIONS.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>
          <div style={{ minWidth: '155px' }}>
            <GlobalDatePicker
              id="dateFrom"
              label="From Date"
              value={dateFrom}
              onChange={(val) => {
                setDateFrom(val);
                setPage(1);
              }}
            />
          </div>
          <div style={{ minWidth: '155px' }}>
            <GlobalDatePicker
              id="dateTo"
              label="To Date"
              value={dateTo}
              onChange={(val) => {
                setDateTo(val);
                setPage(1);
              }}
            />
          </div>
        </div>

        <GlobalTable
          columns={columns}
          data={orders}
          searchable={false}
          loading={loading}
          onRowClick={openOrderModal}
          emptyMessage="No orders match filters. Adjust your filters to view matching orders."
        />

        {totalPages > 1 && (
          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <GlobalPagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </GlobalCard>

      <GlobalModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Manage Order ${selectedOrder.orderNumber}`
            : 'Order Details'
        }
        size="lg"
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-row">
              <GlobalCard variant="info" padding="md">
                <h4 style={{ marginBottom: '0.5rem' }}>Customer &amp; Delivery</h4>
                <p style={{ fontWeight: 600 }}>{selectedOrder.customer.name}</p>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {selectedOrder.customer.email} • {selectedOrder.customer.mobile}
                </p>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                  {selectedOrder.customer.address}, {selectedOrder.customer.city},{' '}
                  {selectedOrder.customer.state} - {selectedOrder.customer.pin}
                </p>
                {(selectedOrder.shippingDetails?.trackingId ||
                  selectedOrder.shippingDetails?.awbCode) && (
                  <p
                    style={{
                      fontSize: '0.84rem',
                      marginTop: '0.45rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Tracking ID:{' '}
                    <strong style={{ color: 'var(--accent)' }}>
                      {selectedOrder.shippingDetails?.trackingId ||
                        selectedOrder.shippingDetails?.awbCode}
                    </strong>
                  </p>
                )}
              </GlobalCard>

              <GlobalCard variant="info" padding="md">
                <h4 style={{ marginBottom: '0.5rem' }}>Totals &amp; Payment</h4>
                <div className="summary-row">
                  <span>Payment Method</span>
                  <strong>{selectedOrder.paymentMethod}</strong>
                </div>
                <div className="summary-row">
                  <span>Payment Status</span>
                  <GlobalBadge
                    tone={
                      selectedOrder.paymentStatus === 'Paid'
                        ? 'success'
                        : selectedOrder.paymentStatus === 'Failed'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {selectedOrder.paymentStatus}
                  </GlobalBadge>
                </div>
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

            <form
              onSubmit={handleUpdateStatus}
              style={{
                padding: '1rem',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.9rem',
              }}
            >
              <h4>Update Order Status</h4>
              <div className="form-row">
                <GlobalSelect
                  id="updateOrderStatus"
                  label="Order Status"
                  value={nextOrderStatus}
                  onChange={(e) =>
                    setNextOrderStatus(e.target.value as OrderStatus)
                  }
                  options={ORDER_STATUS_OPTIONS.map((s) => ({
                    value: s,
                    label: s,
                  }))}
                />
                <GlobalInput
                  id="trackingId"
                  label="Tracking ID"
                  placeholder="e.g., TRK-984512 / BlueDart AWB #12345"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                />
              </div>
              <GlobalInput
                id="statusNote"
                label="Status Note (Optional)"
                placeholder="e.g., Dispatched via BlueDart courier"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
              />
              <div>
                <GlobalButton type="submit" variant="primary" loading={updating}>
                  Save Order Status
                </GlobalButton>
              </div>
            </form>

            <div>
              <h4 style={{ marginBottom: '0.5rem' }}>Items</h4>
              <OrderItemsTable items={selectedOrder.items} />
            </div>

            {selectedOrder.statusHistory &&
              selectedOrder.statusHistory.length > 0 && (
                <div>
                  <h4 style={{ marginBottom: '0.5rem' }}>Status History</h4>
                  <div className="order-timeline">
                    {selectedOrder.statusHistory.map((h, i) => (
                      <div key={i} className="order-timeline-item">
                        <strong style={{ fontSize: '0.9rem' }}>{h.status}</strong>
                        {h.note && (
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {h.note}
                          </p>
                        )}
                        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {new Date(h.updatedAt).toLocaleString('en-IN')}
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
