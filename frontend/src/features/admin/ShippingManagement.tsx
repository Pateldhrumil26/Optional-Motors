import { ExternalLink, RefreshCw, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalModal,
  GlobalTable,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui/GlobalTable';
import {
  fetchAdminShipmentsApi,
  type AdminShipmentFilterStatus,
  type AdminShipmentsResponse,
} from '@/services/shipping.service';
import type { CreatedOrder } from '@/types';
import { formatCurrency } from '@/utils/format';
import { OrderShipmentPanel } from './OrderShipmentPanel';

const STATUS_TABS: Array<{
  key: AdminShipmentFilterStatus;
  label: string;
}> = [
  { key: 'all', label: 'All Shipments' },
  { key: 'pending', label: 'Pending' },
  { key: 'ready_to_ship', label: 'Ready to Ship' },
  { key: 'pickup_scheduled', label: 'Pickup Scheduled' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'rto', label: 'RTO / Returned' },
];

export function ShippingManagement() {
  const [statusFilter, setStatusFilter] =
    useState<AdminShipmentFilterStatus>('all');
  const [data, setData] = useState<AdminShipmentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<CreatedOrder | null>(null);

  const loadShipments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminShipmentsApi(statusFilter);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load shipments.',
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadShipments();
  }, [loadShipments]);

  const handleOrderUpdated = (updated: CreatedOrder) => {
    setSelectedOrder(updated);
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((o) => (o.id === updated.id ? updated : o)),
          }
        : prev,
    );
    void loadShipments();
  };

  const columns: TableColumn<CreatedOrder>[] = [
    {
      key: 'orderNumber',
      header: 'Order #',
      render: (order) => (
        <div>
          <strong>{order.orderNumber}</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {order.paymentMethod} · {order.paymentStatus}
          </div>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer & PIN',
      render: (order) => (
        <div>
          <div style={{ fontWeight: 500 }}>{order.customer?.name || '—'}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {order.customer?.city || ''}, {order.customer?.state || ''} - {order.customer?.pin || ''}
          </div>
        </div>
      ),
    },
    {
      key: 'courier',
      header: 'Courier',
      render: (order) =>
        order.shippingDetails?.courierName || (
          <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
        ),
    },
    {
      key: 'awb',
      header: 'AWB Number',
      render: (order) =>
        order.shippingDetails?.awbCode ? (
          <code style={{ fontSize: '0.82rem' }}>{order.shippingDetails.awbCode}</code>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>—</span>
        ),
    },
    {
      key: 'shippingCost',
      header: 'Shipping Charge',
      render: (order) =>
        formatCurrency(order.shippingDetails?.shippingCost ?? order.shipping),
    },
    {
      key: 'trackingStatus',
      header: 'Shipment Status',
      render: (order) => {
        const status =
          order.shippingDetails?.trackingStatus ||
          (order.shippingDetails?.shipmentId
            ? 'Shipment Created'
            : 'Pending Shipment');
        const tone =
          status === 'Delivered'
            ? 'success'
            : status === 'RTO / Returned'
              ? 'danger'
              : order.shippingDetails?.awbCode
                ? 'info'
                : 'warning';
        return <GlobalBadge tone={tone}>{status}</GlobalBadge>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (order) => (
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          <GlobalButton
            size="sm"
            variant="secondary"
            onClick={() => setSelectedOrder(order)}
          >
            Manage
          </GlobalButton>
          {order.shippingDetails?.labelUrl && (
            <a
              href={order.shippingDetails.labelUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
            >
              Label <ExternalLink size={12} />
            </a>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Shiprocket Shipments</h1>
          <p className="text-muted">
            Create shipments, assign AWB numbers, generate labels, schedule pickups, and track deliveries.
          </p>
        </div>
        <GlobalButton variant="secondary" onClick={() => void loadShipments()}>
          <RefreshCw size={15} /> Refresh
        </GlobalButton>
      </div>

      {error && (
        <div style={{ marginBottom: '1rem' }}>
          <GlobalAlert tone="danger">{error}</GlobalAlert>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '1rem',
        }}
      >
        {STATUS_TABS.map((tab) => {
          const count = data?.counts?.[tab.key] ?? 0;
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              style={{
                padding: '0.5rem 0.9rem',
                borderRadius: '999px',
                border: active
                  ? '1px solid var(--accent-color)'
                  : '1px solid var(--border-color)',
                background: active
                  ? 'var(--accent-color)'
                  : 'var(--bg-card)',
                color: active ? '#fff' : 'var(--text-primary)',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Truck size={14} />
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          columns={columns}
          data={data?.items ?? []}
          loading={loading}
          searchable
          searchPlaceholder="Search by order #, customer, city, AWB, courier..."
          emptyMessage="No shipments match the selected status."
        />
      </GlobalCard>

      <GlobalModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Shipment — ${selectedOrder.orderNumber}`
            : 'Manage Shipment'
        }
        size="lg"
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <GlobalCard variant="info" padding="md">
              <div style={{ fontWeight: 600 }}>{selectedOrder.customer?.name || '—'}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {selectedOrder.customer?.address}, {selectedOrder.customer?.city},{' '}
                {selectedOrder.customer?.state} - {selectedOrder.customer?.pin}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Mobile: {selectedOrder.customer?.mobile || '—'} · Order Total:{' '}
                {formatCurrency(selectedOrder.total)}
              </div>
            </GlobalCard>

            <OrderShipmentPanel
              order={selectedOrder}
              onOrderUpdated={handleOrderUpdated}
            />
          </div>
        )}
      </GlobalModal>
    </>
  );
}
