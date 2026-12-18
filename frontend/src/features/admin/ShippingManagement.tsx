import {
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  PlugZap,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalModal,
  GlobalPageHeader,
  GlobalTable,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui/GlobalTable';
import {
  fetchAdminShipmentsApi,
  fetchShiprocketConnectionApi,
  openShippingDocumentUrl,
  testShiprocketConnectionApi,
  type AdminShipmentFilterStatus,
  type AdminShipmentsResponse,
  type ShiprocketConnectionStatus,
  type ShiprocketConnectionTestResult,
} from '@/services/shipping.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CreatedOrder } from '@/types';
import { formatCurrency } from '@/utils/format';
import { OrderShipmentPanel } from './OrderShipmentPanel';

const STATUS_TABS: Array<{
  key: AdminShipmentFilterStatus;
  label: string;
}> = [
  { key: 'all', label: 'All Orders' },
  { key: 'pending', label: '1. Pending Shipment' },
  { key: 'ready_to_ship', label: '2. Ready to Ship' },
  { key: 'pickup_scheduled', label: '3. Pickup Scheduled' },
  { key: 'in_transit', label: '4. In Transit' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'rto', label: 'RTO / Returned' },
];

export function ShippingManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [statusFilter, setStatusFilter] =
    useState<AdminShipmentFilterStatus>('all');
  const [data, setData] = useState<AdminShipmentsResponse | null>(null);
  const [conn, setConn] = useState<ShiprocketConnectionStatus | null>(null);
  const [testResult, setTestResult] =
    useState<ShiprocketConnectionTestResult | null>(null);
  const [testingConn, setTestingConn] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<CreatedOrder | null>(null);

  const loadConnectionStatus = useCallback(async () => {
    try {
      const status = await fetchShiprocketConnectionApi();
      setConn(status);
    } catch {
      // ignore secondary status error if main table reports error
    }
  }, []);

  const loadShipments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res] = await Promise.all([
        fetchAdminShipmentsApi(statusFilter),
        loadConnectionStatus(),
      ]);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load shipments.',
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, loadConnectionStatus]);

  useEffect(() => {
    void loadShipments();
  }, [loadShipments]);

  const handleTestConnection = async () => {
    setTestingConn(true);
    try {
      const res = await testShiprocketConnectionApi();
      setTestResult(res);
      setConn(res);
      showToast(res.testResultTitle);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not test Shiprocket connection.';
      showToast(msg);
    } finally {
      setTestingConn(false);
    }
  };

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

  const getNextActionHint = (order: CreatedOrder): string => {
    const sd = order.shippingDetails;
    if (!sd?.shipmentId) return 'Next: Create Shipment';
    if (!sd.awbCode) return 'Next: Assign Courier & AWB';
    if (!sd.pickupStatus) return 'Next: Print Label & Schedule Pickup';
    if (order.orderStatus === 'Delivered' || sd.trackingStatus === 'Delivered') {
      return 'Completed';
    }
    return 'Next: Track Delivery';
  };

  const columns: TableColumn<CreatedOrder>[] = [
    {
      key: 'orderNumber',
      header: 'Order #',
      render: (order) => (
        <div>
          <strong>{order.orderNumber}</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {order.paymentMethod} · {order.paymentStatus} ·{' '}
            {formatCurrency(order.total)}
          </div>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer & Delivery PIN',
      render: (order) => (
        <div>
          <div style={{ fontWeight: 600 }}>{order.customer?.name || '—'}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {[order.customer?.city, order.customer?.state]
              .filter(Boolean)
              .join(', ')}
            {order.customer?.pin ? ` - ${order.customer.pin}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'courier',
      header: 'Courier & AWB',
      render: (order) =>
        order.shippingDetails?.courierName || order.shippingDetails?.awbCode ? (
          <div>
            <div style={{ fontWeight: 600 }}>
              {order.shippingDetails?.courierName || 'Assigned'}
            </div>
            {order.shippingDetails?.awbCode && (
              <code
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--text-secondary)',
                }}
              >
                AWB: {order.shippingDetails.awbCode}
              </code>
            )}
          </div>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            Not assigned yet
          </span>
        ),
    },
    {
      key: 'shippingCost',
      header: 'Shipping Fee',
      render: (order) =>
        formatCurrency(order.shippingDetails?.shippingCost ?? order.shipping),
    },
    {
      key: 'trackingStatus',
      header: 'Shipment Stage',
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
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <div>
              <GlobalBadge tone={tone}>{status}</GlobalBadge>
            </div>
            <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
              {getNextActionHint(order)}
            </span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (order) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <GlobalButton
            variant="secondary"
            size="sm"
            onClick={() => setSelectedOrder(order)}
          >
            <Truck size={14} /> Manage
          </GlobalButton>
          {order.shippingDetails?.labelUrl && (
            <GlobalButton
              variant="outline"
              size="sm"
              onClick={() =>
                openShippingDocumentUrl(order.shippingDetails?.labelUrl)
              }
              title="Open Shipping Label"
            >
              <ExternalLink size={13} /> Label
            </GlobalButton>
          )}
        </div>
      ),
    },
  ];

  const counts = data?.counts;
  const connBadgeTone =
    conn?.mode === 'live'
      ? 'success'
      : conn?.mode === 'test'
        ? 'warning'
        : 'danger';

  return (
    <>
      <GlobalPageHeader
        title="Shipping & Shiprocket Fulfillment"
        subtitle="Check Shiprocket connection health, create courier shipments, assign AWB numbers, print labels, and track deliveries."
        actions={
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <GlobalButton
              variant="outline"
              size="sm"
              onClick={() => setShowGuide((v) => !v)}
            >
              <HelpCircle size={14} />{' '}
              {showGuide ? 'Hide Setup Guide' : 'Connection & Setup Guide'}
            </GlobalButton>
            <GlobalButton
              variant="secondary"
              size="sm"
              onClick={() => void loadShipments()}
            >
              <RefreshCw size={14} /> Refresh
            </GlobalButton>
          </div>
        }
      />

      {/* Shiprocket Connection Status Card */}
      {conn && (
        <div style={{ marginBottom: '1rem' }}>
          <GlobalCard variant="basic" padding="md">
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 260 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    flexWrap: 'wrap',
                    marginBottom: '0.35rem',
                  }}
                >
                  <strong style={{ fontSize: '0.98rem' }}>
                    Shiprocket Integration Status
                  </strong>
                  <GlobalBadge tone={connBadgeTone}>
                    {conn.statusLabel}
                  </GlobalBadge>
                </div>
                <p
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    margin: 0,
                    lineHeight: 1.55,
                  }}
                >
                  {conn.summaryMessage}
                </p>
              </div>

              <GlobalButton
                variant="primary"
                size="sm"
                loading={testingConn}
                onClick={() => void handleTestConnection()}
              >
                <PlugZap size={14} /> Test Shiprocket Connection
              </GlobalButton>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '0.75rem',
                marginTop: '0.9rem',
                paddingTop: '0.85rem',
                borderTop: '1px solid var(--border-color)',
                fontSize: '0.82rem',
              }}
            >
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block' }}>
                  Mode
                </span>
                <strong>
                  {conn.testMode
                    ? 'Sandbox / Test Mode (Safe Simulation)'
                    : 'Live Production Courier API'}
                </strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block' }}>
                  Shiprocket API User
                </span>
                <strong>{conn.maskedEmail || 'Not configured'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block' }}>
                  Pickup Location Nickname
                </span>
                <strong>{conn.pickupLocation}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block' }}>
                  Warehouse Pickup PIN
                </span>
                <strong>
                  {conn.pickupPincode}{' '}
                  {conn.pickupPincodeValid ? (
                    <span style={{ color: 'var(--success)', fontSize: '0.75rem' }}>
                      (Valid)
                    </span>
                  ) : (
                    <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>
                      (Invalid 6-digit PIN)
                    </span>
                  )}
                </strong>
              </div>
            </div>

            {conn.issues.length > 0 && (
              <div style={{ marginTop: '0.85rem' }}>
                <GlobalAlert tone="warning" title="Configuration Checklist">
                  <ul style={{ margin: '0.25rem 0 0 1.1rem', padding: 0 }}>
                    {conn.issues.map((issue, idx) => (
                      <li key={idx} style={{ fontSize: '0.83rem' }}>
                        {issue}
                      </li>
                    ))}
                  </ul>
                </GlobalAlert>
              </div>
            )}

            {testResult && (
              <div style={{ marginTop: '0.85rem' }}>
                <GlobalAlert
                  tone={
                    testResult.liveAuthOk
                      ? 'success'
                      : testResult.testMode
                        ? 'info'
                        : 'danger'
                  }
                  title={testResult.testResultTitle}
                >
                  <div style={{ fontSize: '0.84rem', lineHeight: 1.55 }}>
                    {testResult.testResultMessage}
                  </div>
                </GlobalAlert>
              </div>
            )}
          </GlobalCard>
        </div>
      )}

      {/* Collapsible Easy Setup & Connection Example Guide */}
      {showGuide && (
        <div style={{ marginBottom: '1rem' }}>
          <GlobalCard variant="info" padding="md">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.15rem',
              }}
            >
              <div>
                <h4
                  style={{
                    margin: '0 0 0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <ShieldCheck size={17} /> Shiprocket Connection Example (
                  <code>backend/.env</code>)
                </h4>
                <ol
                  style={{
                    margin: '0 0 0.75rem 1.15rem',
                    padding: 0,
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                  }}
                >
                  <li>
                    Log in to <strong>Shiprocket Panel</strong> &rarr;{' '}
                    <strong>Settings &rarr; API &rarr; Configure &rarr; Create API User</strong>{' '}
                    (use a dedicated email different from your main Shiprocket login).
                  </li>
                  <li>
                    Copy your <strong>Pickup Location Nickname</strong> &amp;{' '}
                    <strong>6-digit Warehouse PIN</strong> from{' '}
                    <strong>Settings &rarr; Pickup Addresses</strong>.
                  </li>
                  <li>
                    Set values in <code>backend/.env</code>: keep{' '}
                    <code>SHIPROCKET_TEST_MODE=true</code> for testing, or{' '}
                    <code>false</code> for real courier dispatch.
                  </li>
                </ol>
                <pre
                  style={{
                    margin: 0,
                    padding: '0.75rem',
                    borderRadius: 8,
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.76rem',
                    lineHeight: 1.55,
                    overflowX: 'auto',
                  }}
                >{`SHIPROCKET_BASE_URL=https://apiv2.shiprocket.in/v1/external
SHIPROCKET_EMAIL=api.optionalmotors@gmail.com
SHIPROCKET_PASSWORD=YourShiprocketApiPassword
SHIPROCKET_PICKUP_LOCATION=Primary
SHIPROCKET_PICKUP_PINCODE=384110
SHIPROCKET_WEBHOOK_SECRET=om_webhook_secret_2026
SHIPROCKET_TEST_MODE=false   # true = Sandbox test, false = Live courier`}</pre>
              </div>

              <div>
                <h4
                  style={{
                    margin: '0 0 0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <CheckCircle2 size={17} /> How 4-Step Order Shipping Works
                </h4>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                    fontSize: '0.82rem',
                  }}
                >
                  <div
                    style={{
                      padding: '0.55rem 0.7rem',
                      borderRadius: 8,
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <strong>Step 1 — Create Shipment:</strong> Click{' '}
                    <em>Manage</em> on any Confirmed/Paid order and press{' '}
                    <strong>Create Shiprocket Shipment</strong> to send parcel &amp;
                    customer address to Shiprocket.
                  </div>
                  <div
                    style={{
                      padding: '0.55rem 0.7rem',
                      borderRadius: 8,
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <strong>Step 2 — Choose Courier &amp; Assign AWB:</strong>{' '}
                    Compare available couriers (Delhivery, Blue Dart, Xpressbees)
                    by rate/ETD and assign the tracking <strong>AWB Number</strong>.
                  </div>
                  <div
                    style={{
                      padding: '0.55rem 0.7rem',
                      borderRadius: 8,
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <strong>Step 3 — Print Label &amp; Schedule Pickup:</strong>{' '}
                    Generate the printable shipping label PDF, stick it on the
                    box, and click <strong>Schedule Pickup</strong>.
                  </div>
                  <div
                    style={{
                      padding: '0.55rem 0.7rem',
                      borderRadius: 8,
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <strong>Step 4 — Live Tracking:</strong> Click{' '}
                    <strong>Track Live</strong> (or connect Shiprocket Webhook) to
                    auto-update customer orders to <em>Shipped</em> &amp;{' '}
                    <em>Delivered</em>.
                  </div>
                </div>
              </div>
            </div>
          </GlobalCard>
        </div>
      )}

      {error && (
        <div style={{ marginBottom: '1rem' }}>
          <GlobalAlert tone="danger">{error}</GlobalAlert>
        </div>
      )}

      {/* Quick KPI Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        {[
          {
            key: 'pending' as AdminShipmentFilterStatus,
            title: '1. Pending Shipment',
            value: counts?.pending ?? 0,
            hint: 'Orders ready to create shipment',
          },
          {
            key: 'ready_to_ship' as AdminShipmentFilterStatus,
            title: '2. Ready to Ship',
            value: counts?.ready_to_ship ?? 0,
            hint: 'Assign AWB / print label',
          },
          {
            key: 'in_transit' as AdminShipmentFilterStatus,
            title: '3. Pickup & In Transit',
            value: (counts?.pickup_scheduled ?? 0) + (counts?.in_transit ?? 0),
            hint: `${counts?.pickup_scheduled ?? 0} pickup · ${counts?.in_transit ?? 0} moving`,
          },
          {
            key: 'delivered' as AdminShipmentFilterStatus,
            title: '4. Delivered',
            value: counts?.delivered ?? 0,
            hint: `${counts?.rto ?? 0} RTO / returned`,
          },
        ].map((card) => {
          const isSelected = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() =>
                setStatusFilter(isSelected ? 'all' : card.key)
              }
              style={{
                textAlign: 'left',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                border: isSelected
                  ? '1px solid var(--accent)'
                  : '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {card.title}
              </div>
              <div
                style={{
                  fontSize: '1.45rem',
                  fontWeight: 700,
                  margin: '0.15rem 0',
                }}
              >
                {card.value}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                {card.hint}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.45rem',
          flexWrap: 'wrap',
          marginBottom: '1rem',
        }}
      >
        {STATUS_TABS.map((tab) => {
          const count = data?.counts?.[tab.key] ?? 0;
          const active = statusFilter === tab.key;
          return (
            <GlobalButton
              key={tab.key}
              type="button"
              size="sm"
              variant={active ? 'primary' : 'outline'}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label} ({count})
            </GlobalButton>
          );
        })}
      </div>

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          columns={columns}
          data={data?.items ?? []}
          loading={loading}
          searchable
          onRowClick={setSelectedOrder}
          searchPlaceholder="Search by order #, customer name, city, PIN, AWB, or courier..."
          emptyMessage="No orders match this shipping stage yet. Confirmed or paid orders appear here automatically."
        />
      </GlobalCard>

      <GlobalModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={
          selectedOrder
            ? `Manage Shipment — ${selectedOrder.orderNumber}`
            : 'Manage Shipment'
        }
        subtitle={
          selectedOrder
            ? `${selectedOrder.paymentMethod} (${selectedOrder.paymentStatus}) · Order Total ${formatCurrency(selectedOrder.total)}`
            : undefined
        }
        size="lg"
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <GlobalCard variant="info" padding="md">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '0.74rem',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Delivery Recipient &amp; Address
                  </div>
                  <div style={{ fontWeight: 700, marginTop: '0.15rem' }}>
                    {selectedOrder.customer?.name || '—'}
                  </div>
                  <div
                    style={{
                      fontSize: '0.84rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {selectedOrder.customer?.address},{' '}
                    {selectedOrder.customer?.city},{' '}
                    {selectedOrder.customer?.state} -{' '}
                    <strong>{selectedOrder.customer?.pin}</strong>
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                      marginTop: '0.2rem',
                    }}
                  >
                    Phone: {selectedOrder.customer?.mobile || '—'} · Email:{' '}
                    {selectedOrder.customer?.email || '—'}
                  </div>
                </div>

                <div style={{ fontSize: '0.82rem', textAlign: 'right' }}>
                  <div style={{ color: 'var(--text-muted)' }}>Items</div>
                  <strong>
                    {selectedOrder.items?.reduce((s, i) => s + i.qty, 0) || 0} pcs
                  </strong>
                  <div
                    style={{ color: 'var(--text-muted)', marginTop: '0.35rem' }}
                  >
                    Order Status
                  </div>
                  <GlobalBadge tone="info">
                    {selectedOrder.orderStatus}
                  </GlobalBadge>
                </div>
              </div>
            </GlobalCard>

            <OrderShipmentPanel
              key={selectedOrder.id}
              order={selectedOrder}
              onOrderUpdated={handleOrderUpdated}
            />
          </div>
        )}
      </GlobalModal>
    </>
  );
}
