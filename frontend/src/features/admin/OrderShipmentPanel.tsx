import {
  CheckCircle2,
  ExternalLink,
  FileText,
  PackageCheck,
  RefreshCw,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalSelect,
} from '@/components/ui';
import {
  assignAwbApi,
  createShipmentApi,
  fetchOrderCouriersApi,
  generateLabelApi,
  generateManifestApi,
  openShippingDocumentUrl,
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
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const [couriers, setCouriers] = useState<ShiprocketCourierOption[]>([]);
  const [selectedCourierId, setSelectedCourierId] = useState<string>(
    order.shippingDetails?.courierId
      ? String(order.shippingDetails.courierId)
      : '',
  );

  const sd = order.shippingDetails;
  const hasShipment = Boolean(sd?.shipmentId);
  const hasAwb = Boolean(sd?.awbCode);
  const hasPickup = Boolean(sd?.pickupStatus);
  const isDelivered =
    order.orderStatus === 'Delivered' || sd?.trackingStatus === 'Delivered';

  const currentStep = !hasShipment
    ? 1
    : !hasAwb
      ? 2
      : !hasPickup
        ? 3
        : 4;

  const canCreateShipment =
    order.orderStatus !== 'Cancelled' &&
    order.orderStatus !== 'Pending' &&
    !(order.paymentMethod === 'RAZORPAY' && order.paymentStatus !== 'Paid');

  const runAction = async (key: string, fn: () => Promise<void>) => {
    setBusyAction(key);
    setError(null);
    setSuccessNote(null);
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
      const note = `Step 1 complete: Shiprocket Shipment #${updated.shippingDetails?.shipmentId ?? ''} created. Next, choose a courier and assign an AWB number.`;
      setSuccessNote(note);
      showToast('Shiprocket shipment created');
    });

  const handleLoadCouriers = () =>
    runAction('couriers', async () => {
      const res = await fetchOrderCouriersApi(order.id);
      setCouriers(res.couriers);
      if (!selectedCourierId && res.recommendedCourier) {
        setSelectedCourierId(String(res.recommendedCourier.courierCompanyId));
      }
      if (res.couriers.length === 0) {
        setError(
          `No serviceable courier partners returned for delivery PIN ${order.customer?.pin}.`,
        );
      } else {
        setSuccessNote(
          `Found ${res.couriers.length} serviceable couriers from PIN ${res.pickupPincode} to ${res.deliveryPincode} (${res.weightKg} kg). Select a courier and click Assign AWB.`,
        );
      }
      showToast(`Loaded ${res.couriers.length} available couriers`);
    });

  const handleAssignAwb = () =>
    runAction('awb', async () => {
      const cid = selectedCourierId ? Number(selectedCourierId) : undefined;
      const updated = await assignAwbApi(order.id, cid);
      onOrderUpdated(updated);
      setSuccessNote(
        `Step 2 complete: AWB ${updated.shippingDetails?.awbCode ?? ''} assigned via ${updated.shippingDetails?.courierName ?? 'courier'}. Next, generate the shipping label and schedule courier pickup.`,
      );
      showToast('AWB assigned successfully');
    });

  const handleGenerateLabel = () =>
    runAction('label', async () => {
      const res = await generateLabelApi(order.id);
      onOrderUpdated(res.order);
      setSuccessNote(
        'Shipping label generated! Click "Open Label" to view or print it for the parcel.',
      );
      showToast('Shipping label generated');
    });

  const handleGenerateManifest = () =>
    runAction('manifest', async () => {
      const res = await generateManifestApi(order.id);
      onOrderUpdated(res.order);
      setSuccessNote(
        'Pickup manifest generated! Click "Open Manifest" to print the courier handover sheet.',
      );
      showToast('Manifest generated');
    });

  const handleSchedulePickup = () =>
    runAction('pickup', async () => {
      const updated = await schedulePickupApi(order.id);
      onOrderUpdated(updated);
      setSuccessNote(
        'Step 3 complete: Courier pickup scheduled! Use "Track Live" anytime to sync latest delivery scans.',
      );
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
      setSuccessNote(`Live tracking synced — current status: ${res.trackingStatus}.`);
      showToast(`Latest tracking: ${res.trackingStatus}`);
    });

  const steps = [
    { num: 1, title: 'Create Shipment', done: hasShipment },
    { num: 2, title: 'Courier & AWB', done: hasAwb },
    { num: 3, title: 'Label & Pickup', done: hasPickup },
    { num: 4, title: 'Track Delivery', done: isDelivered },
  ];

  return (
    <div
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <h4
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            margin: 0,
          }}
        >
          <Truck size={18} /> Shiprocket Fulfillment Workflow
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
          {sd?.trackingStatus ||
            (sd?.shipmentId ? 'Shipment Created' : 'Pending Shipment')}
        </GlobalBadge>
      </div>

      {/* Visual 4-Step Progress Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
          gap: '0.5rem',
        }}
      >
        {steps.map((step) => {
          const isCurrent = currentStep === step.num && !step.done;
          return (
            <div
              key={step.num}
              style={{
                padding: '0.55rem 0.7rem',
                borderRadius: 8,
                border: isCurrent
                  ? '1px solid var(--accent)'
                  : step.done
                    ? '1px solid var(--success)'
                    : '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.78rem',
              }}
            >
              {step.done ? (
                <CheckCircle2
                  size={15}
                  style={{ color: 'var(--success)', flexShrink: 0 }}
                />
              ) : (
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 999,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    flexShrink: 0,
                    background: isCurrent
                      ? 'var(--accent)'
                      : 'var(--bg-surface-hover)',
                    color: isCurrent ? '#fff' : 'var(--text-muted)',
                  }}
                >
                  {step.num}
                </span>
              )}
              <span
                style={{
                  fontWeight: isCurrent || step.done ? 600 : 500,
                  color:
                    isCurrent || step.done
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>

      {error && (
        <GlobalAlert tone="danger" title="Shiprocket Message">
          {error}
        </GlobalAlert>
      )}

      {successNote && (
        <GlobalAlert tone="success" title="Shiprocket Update">
          {successNote}
        </GlobalAlert>
      )}

      {/* Shipment Details Summary Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
          gap: '0.6rem',
          fontSize: '0.83rem',
          padding: '0.75rem',
          borderRadius: 8,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
        }}
      >
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>
            Shiprocket Order ID
          </span>
          <strong>{sd?.shiprocketOrderId ?? 'Not created'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>
            Shipment ID
          </span>
          <strong>{sd?.shipmentId ?? 'Not created'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>
            AWB Tracking Code
          </span>
          <strong>{sd?.awbCode || 'Pending AWB'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>
            Courier Partner
          </span>
          <strong>{sd?.courierName || 'Unassigned'}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>
            Shipping Cost
          </span>
          <strong>
            {typeof sd?.shippingCost === 'number'
              ? formatCurrency(sd.shippingCost)
              : formatCurrency(order.shipping)}
          </strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)', display: 'block' }}>
            Pickup Status
          </span>
          <strong>{sd?.pickupStatus || 'Not scheduled'}</strong>
        </div>
      </div>

      {/* Step-Aware Action Controls */}
      {!sd?.shipmentId ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {!canCreateShipment ? (
            <GlobalAlert tone="warning" title="Order Not Eligible for Shipment Yet">
              {order.orderStatus === 'Cancelled'
                ? 'This order is cancelled, so a courier shipment cannot be created.'
                : order.orderStatus === 'Pending'
                  ? 'Confirm the order first (in Orders Management) before creating a Shiprocket shipment.'
                  : 'Online Razorpay payment is still pending. Wait until payment is marked Paid before shipping.'}
            </GlobalAlert>
          ) : (
            <div
              style={{
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <strong>Step 1:</strong> Send this order&apos;s items, parcel weight,
              and customer address to Shiprocket to generate a Shipment ID.
            </div>
          )}
          <div>
            <GlobalButton
              type="button"
              variant="primary"
              disabled={!canCreateShipment || busyAction !== null}
              loading={busyAction === 'create'}
              onClick={handleCreateShipment}
            >
              <Truck size={15} /> 1. Create Shiprocket Shipment
            </GlobalButton>
          </div>
        </div>
      ) : !sd.awbCode ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <strong>Step 2:</strong> Check available courier rates for PIN{' '}
            <strong>{order.customer?.pin}</strong>, or directly assign the
            recommended courier&apos;s AWB tracking number.
          </div>
          <div
            style={{
              display: 'flex',
              gap: '0.6rem',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
            }}
          >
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
              <div style={{ minWidth: '250px', flex: 1 }}>
                <GlobalSelect
                  id={`courier-${order.id}`}
                  label="Select Courier Partner"
                  value={selectedCourierId}
                  onChange={(e) => setSelectedCourierId(e.target.value)}
                  options={couriers.map((c) => ({
                    value: String(c.courierCompanyId),
                    label: `${c.courierName}${c.isRecommended ? ' ★ Recommended' : ''} — ${formatCurrency(Math.round(c.rate))}${c.etd ? ` (ETD: ${c.etd})` : ''}`,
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
              {selectedCourierId
                ? '2. Assign Selected Courier AWB'
                : '2. Auto-Assign Recommended AWB'}
            </GlobalButton>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {!sd.pickupStatus ? (
              <>
                <strong>Step 3:</strong> Generate &amp; print the parcel shipping
                label, then click <strong>Schedule Pickup</strong> so{' '}
                <strong>{sd.courierName || 'the courier'}</strong> collects the
                package.
              </>
            ) : (
              <>
                <strong>Step 4:</strong> Pickup is scheduled. Print documents or
                click <strong>Track Live</strong> to fetch the latest courier scan
                updates.
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <GlobalButton
              type="button"
              variant="secondary"
              size="sm"
              disabled={busyAction !== null}
              loading={busyAction === 'label'}
              onClick={handleGenerateLabel}
            >
              <FileText size={14} />{' '}
              {sd.labelUrl ? 'Regenerate Label' : 'Generate Label'}
            </GlobalButton>
            <GlobalButton
              type="button"
              variant={sd.pickupStatus ? 'secondary' : 'primary'}
              size="sm"
              disabled={busyAction !== null}
              loading={busyAction === 'pickup'}
              onClick={handleSchedulePickup}
            >
              <PackageCheck size={14} />{' '}
              {sd.pickupStatus ? 'Reschedule Pickup' : 'Schedule Pickup'}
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
              <GlobalButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openShippingDocumentUrl(sd.labelUrl)}
              >
                Open Label <ExternalLink size={13} />
              </GlobalButton>
            )}
            {sd.manifestUrl && (
              <GlobalButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openShippingDocumentUrl(sd.manifestUrl)}
              >
                Open Manifest <ExternalLink size={13} />
              </GlobalButton>
            )}
            {sd.trackingUrl && (
              <GlobalButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  window.open(sd.trackingUrl, '_blank', 'noopener,noreferrer')
                }
              >
                Courier Tracking Page <ExternalLink size={13} />
              </GlobalButton>
            )}
          </div>
        </div>
      )}

      {sd?.trackingHistory && sd.trackingHistory.length > 0 && (
        <div style={{ marginTop: '0.25rem' }}>
          <strong
            style={{
              fontSize: '0.84rem',
              display: 'block',
              marginBottom: '0.45rem',
            }}
          >
            Shipment Activity &amp; Scan History
          </strong>
          <div className="order-timeline">
            {sd.trackingHistory.map((ev, idx) => (
              <div key={ev.eventKey || idx} className="order-timeline-item">
                <strong style={{ fontSize: '0.85rem' }}>{ev.status}</strong>
                <p
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    margin: '0.1rem 0',
                  }}
                >
                  {ev.activity}
                  {ev.location ? ` · ${ev.location}` : ''}
                </p>
                <p
                  style={{
                    fontSize: '0.74rem',
                    color: 'var(--text-muted)',
                    margin: 0,
                  }}
                >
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
