import { ExternalLink, FileText, PackageCheck, RefreshCw, Truck } from 'lucide-react';
import { useState } from 'react';
import { GlobalAlert, GlobalBadge, GlobalButton, GlobalSelect } from '@/components/ui';
import {
  assignAwbApi,
  createShipmentApi,
  fetchOrderCouriersApi,
  generateLabelApi,
  generateManifestApi,
  schedulePickupApi,
  trackOrderShipmentApi,
} from '@/services/shipping.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CreatedOrder, ShiprocketCourierOption } from '@/types';
import { formatCurrency } from '@/utils/format';

interface OrderShipmentPanelProps {
  order: CreatedOrder;
  onOrderUpdated: (updated: CreatedOrder) => void;
}

export function OrderShipmentPanel({
  order,
  onOrderUpdated,
}: OrderShipmentPanelProps) {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [couriers, setCouriers] = useState<ShiprocketCourierOption[]>([]);
  const [selectedCourierId, setSelectedCourierId] = useState<string>(
    order.shippingDetails?.courierId
      ? String(order.shippingDetails.courierId)
      : '',
  );

  const sd = order.shippingDetails;
  const canCreateShipment =
    order.orderStatus !== 'Cancelled' &&
    !(order.paymentMethod === 'RAZORPAY' && order.paymentStatus !== 'Paid');

  const runAction = async (
    key: string,
    fn: () => Promise<void>,
  ) => {
    setBusyAction(key);
    setError(null);
    try {
      await fn();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Shipping action failed.';
      setError(msg);
      showToast(msg);
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateShipment = () =>
    runAction('create', async () => {
      const updated = await createShipmentApi(order.id);
      onOrderUpdated(updated);
      showToast('Shiprocket shipment created');
    });

  const handleLoadCouriers = () =>
    runAction('couriers', async () => {
      const res = await fetchOrderCouriersApi(order.id);
      setCouriers(res.couriers);
      if (!selectedCourierId && res.recommendedCourier) {
        setSelectedCourierId(String(res.recommendedCourier.courierCompanyId));
      }
      showToast(`Loaded ${res.couriers.length} available couriers`);
    });

  const handleAssignAwb = () =>
    runAction('awb', async () => {
      const cid = selectedCourierId ? Number(selectedCourierId) : undefined;
      const updated = await assignAwbApi(order.id, cid);
      onOrderUpdated(updated);
      showToast('AWB assigned successfully');
    });

  const handleGenerateLabel = () =>
    runAction('label', async () => {
      const res = await generateLabelApi(order.id);
      onOrderUpdated(res.order);
      showToast('Shipping label generated');
    });

  const handleGenerateManifest = () =>
    runAction('manifest', async () => {
      const res = await generateManifestApi(order.id);
      onOrderUpdated(res.order);
      showToast('Manifest generated');
    });

  const handleSchedulePickup = () =>
    runAction('pickup', async () => {
      const updated = await schedulePickupApi(order.id);
      onOrderUpdated(updated);
      showToast('Pickup scheduled with courier');
    });

  const handleTrack = () =>
    runAction('track', async () => {
      const res = await trackOrderShipmentApi(order.id);
      onOrderUpdated({
        ...order,
        shippingDetails: {
          ...order.shippingDetails,
          trackingStatus: res.trackingStatus,
          trackingUrl: res.trackingUrl || order.shippingDetails?.trackingUrl,
          trackingHistory: res.trackingHistory,
        },
      });
      showToast(`Latest tracking: ${res.trackingStatus}`);
    });

  return (
    <div
      style={{
        padding: '1rem',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', margin: 0 }}>
          <Truck size={18} /> Shiprocket Fulfillment &amp; Tracking
        </h4>
        <GlobalBadge
          tone={
            sd?.trackingStatus === 'Delivered'
              ? 'success'
              : sd?.trackingStatus === 'RTO / Returned'
                ? 'danger'
                : sd?.awbCode
                  ? 'info'
                  : 'warning'
          }
        >
          {sd?.trackingStatus || (sd?.shipmentId ? 'Shipment Created' : 'Not Shipped')}
        </GlobalBadge>
      </div>

      {error && <GlobalAlert tone="danger">{error}</GlobalAlert>}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
          gap: '0.6rem',
          fontSize: '0.84rem',
        }}
      >
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>Shiprocket Order</span>
          <strong>{sd?.shiprocketOrderId ?? '—'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>Shipment ID</span>
          <strong>{sd?.shipmentId ?? '—'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>AWB Number</span>
          <strong>{sd?.awbCode || '—'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>Courier</span>
          <strong>{sd?.courierName || '—'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>Shipping Cost</span>
          <strong>
            {typeof sd?.shippingCost === 'number'
              ? formatCurrency(sd.shippingCost)
              : formatCurrency(order.shipping)}
          </strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>Pickup Status</span>
          <strong>{sd?.pickupStatus || '—'}</strong>
        </div>
      </div>

      {!sd?.shipmentId ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {!canCreateShipment && (
            <GlobalAlert tone="warning">
              Shipment cannot be created until online payment is completed or if the order is cancelled.
            </GlobalAlert>
          )}
          <div>
            <GlobalButton
              type="button"
              variant="primary"
              disabled={!canCreateShipment || busyAction !== null}
              loading={busyAction === 'create'}
              onClick={handleCreateShipment}
            >
              Create Shiprocket Shipment
            </GlobalButton>
          </div>
        </div>
      ) : !sd.awbCode ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <GlobalButton
              type="button"
              variant="secondary"
              disabled={busyAction !== null}
              loading={busyAction === 'couriers'}
              onClick={handleLoadCouriers}
            >
              Fetch Available Couriers
            </GlobalButton>
            {couriers.length > 0 && (
              <div style={{ minWidth: '240px', flex: 1 }}>
                <GlobalSelect
                  id={`courier-${order.id}`}
                  label="Select Courier"
                  value={selectedCourierId}
                  onChange={(e) => setSelectedCourierId(e.target.value)}
                  options={couriers.map((c) => ({
                    value: String(c.courierCompanyId),
                    label: `${c.courierName} — ${formatCurrency(Math.round(c.rate))}${c.etd ? ` (${c.etd})` : ''}`,
                  }))}
                />
              </div>
            )}
            <GlobalButton
              type="button"
              variant="primary"
              disabled={busyAction !== null}
              loading={busyAction === 'awb'}
              onClick={handleAssignAwb}
            >
              {selectedCourierId ? 'Assign Selected AWB' : 'Assign Recommended AWB'}
            </GlobalButton>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <GlobalButton
            type="button"
            variant="secondary"
            size="sm"
            disabled={busyAction !== null}
            loading={busyAction === 'label'}
            onClick={handleGenerateLabel}
          >
            <FileText size={14} /> Generate Label
          </GlobalButton>
          <GlobalButton
            type="button"
            variant="primary"
            size="sm"
            disabled={busyAction !== null}
            loading={busyAction === 'pickup'}
            onClick={handleSchedulePickup}
          >
            <PackageCheck size={14} /> Schedule Pickup
          </GlobalButton>
          <GlobalButton
            type="button"
            variant="secondary"
            size="sm"
            disabled={busyAction !== null}
            loading={busyAction === 'manifest'}
            onClick={handleGenerateManifest}
          >
            Generate Manifest
          </GlobalButton>
          <GlobalButton
            type="button"
            variant="secondary"
            size="sm"
            disabled={busyAction !== null}
            loading={busyAction === 'track'}
            onClick={handleTrack}
          >
            <RefreshCw size={14} /> Track Live
          </GlobalButton>
          {sd.labelUrl && (
            <a
              href={sd.labelUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              Open Label <ExternalLink size={13} />
            </a>
          )}
          {sd.manifestUrl && (
            <a
              href={sd.manifestUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              Open Manifest <ExternalLink size={13} />
            </a>
          )}
          {sd.trackingUrl && (
            <a
              href={sd.trackingUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              Courier Tracking <ExternalLink size={13} />
            </a>
          )}
        </div>
      )}

      {sd?.trackingHistory && sd.trackingHistory.length > 0 && (
        <div style={{ marginTop: '0.25rem' }}>
          <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: '0.45rem' }}>
            Shipment Tracking History
          </strong>
          <div className="order-timeline">
            {sd.trackingHistory.map((ev, idx) => (
              <div key={ev.eventKey || idx} className="order-timeline-item">
                <strong style={{ fontSize: '0.85rem' }}>{ev.status}</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.1rem 0' }}>
                  {ev.activity}
                  {ev.location ? ` · ${ev.location}` : ''}
                </p>
                <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: 0 }}>
                  {new Date(ev.date).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
