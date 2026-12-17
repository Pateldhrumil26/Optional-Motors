import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalModal,
} from '@/components/ui';
import { fetchMyAddressesApi } from '@/services/account.service';
import { fetchCheckoutPoliciesApi, type LegalPageItem } from '@/services/legal.service';
import { lookupPincodeApi } from '@/services/shipping.service';
import {
  createOrder,
  fetchRazorpayConfig,
  verifyOrderPayment,
} from '@/services/storefront.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { CreatedOrder, OrderCustomer, PaymentMethod } from '@/types';
import { calculateTotals, formatCurrency } from '@/utils/format';
import { openRazorpayCheckout } from '@/utils/razorpay';

const INITIAL_CUSTOMER: OrderCustomer = {
  name: '',
  mobile: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pin: '',
};

type FormErrors = Partial<Record<keyof OrderCustomer, string>>;

function makeIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `om-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutModal() {
  const navigate = useNavigate();
  const isCheckoutOpen = useStorefrontStore((s) => s.isCheckoutOpen);
  const closeCheckout = useStorefrontStore((s) => s.closeCheckout);
  const cart = useStorefrontStore((s) => s.cart);
  const checkoutOverride = useStorefrontStore((s) => s.checkoutOverride);
  const clearCart = useStorefrontStore((s) => s.clearCart);
  const couponCode = useStorefrontStore((s) => s.couponCode);
  const showToast = useStorefrontStore((s) => s.showToast);
  const siteMasters = useStorefrontStore((s) => s.siteMasters);

  const user = useAuthStore((s) => s.user);

  const [customer, setCustomer] = useState<OrderCustomer>(INITIAL_CUSTOMER);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [idempotencyKey, setIdempotencyKey] = useState<string>(makeIdempotencyKey);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [checkoutPolicies, setCheckoutPolicies] = useState<LegalPageItem[]>([]);
  const [acceptedLegalTerms, setAcceptedLegalTerms] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<CreatedOrder | null>(
    null,
  );

  const activeItems = checkoutOverride || cart;
  const baseTotals = calculateTotals(activeItems);
  const subtotal = baseTotals.subtotal;
  const isGujaratZone =
    customer.state.trim().toLowerCase().includes('gujarat') ||
    /^3[6-9]\d{4}$/.test(customer.pin.trim());
  const hasLocationInput =
    /^\d{6}$/.test(customer.pin.trim()) || customer.state.trim().length >= 2;
  const masterZoneCharges = siteMasters?.['shipping-charges'] || [];
  const activeZoneCharge = hasLocationInput
    ? masterZoneCharges.find(
        (m) =>
          m.isActive &&
          m.data?.zone === (isGujaratZone ? 'gujarat' : 'out_of_state'),
      ) || null
    : null;
  const shipping =
    activeZoneCharge && typeof activeZoneCharge.data?.charge === 'number'
      ? Math.round(activeZoneCharge.data.charge)
      : !hasLocationInput && masterZoneCharges.some((m) => m.isActive)
        ? null
        : baseTotals.shipping;
  const total = Math.max(0, subtotal + (shipping ?? 0));

  useEffect(() => {
    const pin = customer.pin.trim();
    if (!/^\d{6}$/.test(pin)) return;
    let cancelled = false;
    void lookupPincodeApi(pin)
      .then((info) => {
        if (cancelled || !info.found) return;
        setCustomer((prev) => ({
          ...prev,
          city: info.city || prev.city,
          state: info.state || prev.state,
        }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [customer.pin]);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    setIdempotencyKey(makeIdempotencyKey());
    setAcceptedLegalTerms(false);
    void fetchCheckoutPoliciesApi()
      .then((list) => setCheckoutPolicies(list))
      .catch(() => setCheckoutPolicies([]));
    if (!user) return;

    setCustomer((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
      mobile: prev.mobile || user.phone || '',
    }));

    void fetchMyAddressesApi()
      .then((addresses) => {
        const def = addresses.find((a) => a.isDefault) || addresses[0];
        if (!def) return;
        setCustomer((prev) => ({
          name: prev.name || def.fullName,
          mobile: prev.mobile || def.phone,
          email: prev.email || user.email,
          address: prev.address || def.addressLine,
          city: prev.city || def.city,
          state: prev.state || def.state,
          pin: prev.pin || def.postalCode,
        }));
      })
      .catch(() => {
        // ignore if addresses unavailable
      });
  }, [isCheckoutOpen, user]);

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrors({});
    setSubmitError(null);
    closeCheckout();
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (customer.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!/^\d{10}$/.test(customer.mobile.trim())) {
      next.mobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (customer.address.trim().length < 5) {
      next.address = 'Enter your full street address.';
    }
    if (customer.city.trim().length < 2) {
      next.city = 'Enter your city.';
    }
    if (customer.state.trim().length < 2) {
      next.state = 'Enter your state.';
    }
    if (!/^\d{6}$/.test(customer.pin.trim())) {
      next.pin = 'Enter a valid 6-digit PIN code.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setSubmitError('Please sign in to place an order.');
      return;
    }
    if (!validate() || activeItems.length === 0) return;

    setSubmitting(true);
    setSubmitError(null);

    const payloadCustomer: OrderCustomer = {
      name: customer.name.trim(),
      mobile: customer.mobile.trim(),
      email: customer.email.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      state: customer.state.trim(),
      pin: customer.pin.trim(),
    };

    try {
      const order = await createOrder({
        customer: payloadCustomer,
        items: activeItems.map((item) => ({
          productId: item.id,
          qty: item.qty,
        })),
        paymentMethod,
        couponCode: couponCode || undefined,
        acceptedLegalTerms: true,
        acceptedLegalSlugs: checkoutPolicies.map((p) => p.slug),
        idempotencyKey,
      });

      if (paymentMethod === 'RAZORPAY') {
        const rzpOrderId = order.paymentDetails?.razorpayOrderId;
        if (!rzpOrderId) {
          if (!checkoutOverride) {
            clearCart();
          }
          closeCheckout();
          await navigate({
            to: '/payment/$orderId',
            params: { orderId: order.id },
          });
          return;
        }

        try {
          const rzpConfig = await fetchRazorpayConfig();
          const paymentRes = await openRazorpayCheckout({
            keyId: rzpConfig.keyId,
            razorpayOrderId: rzpOrderId,
            amountInRupees: order.total,
            orderNumber: order.orderNumber,
            customerName: payloadCustomer.name,
            customerEmail: payloadCustomer.email,
            customerPhone: payloadCustomer.mobile,
          });
          const verifiedOrder = await verifyOrderPayment(order.id, {
            razorpayOrderId: paymentRes.razorpay_order_id,
            razorpayPaymentId: paymentRes.razorpay_payment_id,
            razorpaySignature: paymentRes.razorpay_signature,
          });
          if (!checkoutOverride) {
            clearCart();
          }
          setConfirmedOrder(verifiedOrder);
          setCustomer(INITIAL_CUSTOMER);
          showToast(
            `Payment successful! Order ${verifiedOrder.orderNumber} confirmed.`,
          );
        } catch (payErr) {
          if (!checkoutOverride) {
            clearCart();
          }
          closeCheckout();
          showToast(
            payErr instanceof Error
              ? payErr.message
              : 'Payment was not completed. You can retry payment here.',
          );
          await navigate({
            to: '/payment/$orderId',
            params: { orderId: order.id },
          });
        }
      } else {
        if (!checkoutOverride) {
          clearCart();
        }
        setConfirmedOrder(order);
        setCustomer(INITIAL_CUSTOMER);
        showToast('Order placed successfully!');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not place order.';
      setSubmitError(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlobalModal
      open={isCheckoutOpen}
      onClose={handleClose}
      title="Checkout & Delivery Details"
      size="lg"
      titleId="checkoutModalTitle"
    >
      {!confirmedOrder ? (
        <div className="checkout-grid">
          <form onSubmit={handleSubmit} className="checkout-form" noValidate>
            {!user && (
              <div style={{ marginBottom: '0.85rem' }}>
                <GlobalAlert tone="info">
                  Have an account?{' '}
                  <Link
                    to="/login"
                    onClick={handleClose}
                    style={{ color: 'var(--accent)', fontWeight: 600 }}
                  >
                    Sign in
                  </Link>{' '}
                  to auto-fill your address and track orders in My Account.
                </GlobalAlert>
              </div>
            )}

            <GlobalInput
              id="custName"
              label="Customer Full Name"
              required
              placeholder="e.g., Aarav Patel"
              value={customer.name}
              onChange={(e) =>
                setCustomer((c) => ({ ...c, name: e.target.value }))
              }
              error={errors.name}
            />

            <div className="form-row">
              <GlobalInput
                id="custMobile"
                type="tel"
                label="Mobile Number"
                required
                placeholder="10-digit mobile number"
                maxLength={10}
                value={customer.mobile}
                onChange={(e) =>
                  setCustomer((c) => ({
                    ...c,
                    mobile: e.target.value.replace(/\D/g, ''),
                  }))
                }
                error={errors.mobile}
              />

              <GlobalInput
                id="custEmail"
                type="email"
                label="Email Address"
                required
                placeholder="name@example.com"
                value={customer.email}
                onChange={(e) =>
                  setCustomer((c) => ({ ...c, email: e.target.value }))
                }
                error={errors.email}
              />
            </div>

            <GlobalInput
              id="custAddress"
              label="House / Building / Street Address"
              required
              placeholder="Flat / House No., Building, Street"
              value={customer.address}
              onChange={(e) =>
                setCustomer((c) => ({ ...c, address: e.target.value }))
              }
              error={errors.address}
            />

            <div className="form-row form-row-3">
              <GlobalInput
                id="custCity"
                label="City"
                required
                placeholder="City"
                value={customer.city}
                onChange={(e) =>
                  setCustomer((c) => ({ ...c, city: e.target.value }))
                }
                error={errors.city}
              />

              <GlobalInput
                id="custState"
                label="State"
                required
                placeholder="State"
                value={customer.state}
                onChange={(e) =>
                  setCustomer((c) => ({ ...c, state: e.target.value }))
                }
                error={errors.state}
              />

              <GlobalInput
                id="custPin"
                label="PIN Code"
                required
                placeholder="6-digit PIN"
                maxLength={6}
                value={customer.pin}
                onChange={(e) =>
                  setCustomer((c) => ({
                    ...c,
                    pin: e.target.value.replace(/\D/g, ''),
                  }))
                }
                error={errors.pin}
              />
            </div>

            <div style={{ marginTop: '0.4rem', marginBottom: '0.85rem' }}>
              <label className="field-label" style={{ display: 'block', marginBottom: '0.45rem' }}>
                Payment Method
              </label>
              <div className="payment-methods-grid">
                <button
                  type="button"
                  className={`payment-option${paymentMethod === 'COD' ? ' active' : ''}`}
                  onClick={() => setPaymentMethod('COD')}
                >
                  <strong>Cash on Delivery (COD)</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Pay with cash or UPI on doorstep delivery
                  </span>
                </button>
                <button
                  type="button"
                  className={`payment-option${paymentMethod === 'RAZORPAY' ? ' active' : ''}`}
                  onClick={() => setPaymentMethod('RAZORPAY')}
                >
                  <strong>Online Payment (Razorpay)</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Cards, UPI &amp; NetBanking (Server-verified)
                  </span>
                </button>
              </div>
            </div>

            <div
              style={{
                margin: '0.5rem 0 0.85rem',
                padding: '0.75rem 0.9rem',
                borderRadius: '10px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-secondary)',
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.55rem',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  lineHeight: 1.45,
                  color: 'var(--text-secondary)',
                }}
              >
                <input
                  type="checkbox"
                  checked={acceptedLegalTerms}
                  onChange={(e) => setAcceptedLegalTerms(e.target.checked)}
                  style={{ marginTop: '0.2rem', accentColor: 'var(--accent)' }}
                />
                <span>
                  I agree to the{' '}
                  <Link
                    to="/legal/$slug"
                    params={{ slug: 'terms-and-conditions' }}
                    target="_blank"
                    style={{
                      color: 'var(--accent)',
                      fontWeight: 600,
                      textDecoration: 'underline',
                    }}
                  >
                    Terms &amp; Conditions and Policies
                  </Link>
                  .
                </span>
              </label>
            </div>

            {submitError && (
              <p
                className="form-feedback error"
                style={{ marginBottom: '0.75rem' }}
              >
                {submitError}
              </p>
            )}

            <GlobalButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={!acceptedLegalTerms}
              loading={submitting}
            >
              {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
            </GlobalButton>
          </form>

          <GlobalCard variant="info" padding="md" className="order-summary">
            <h3>Order Summary</h3>
            <div className="summary-items">
              {activeItems.map((item) => (
                <div className="summary-item-row" key={item.id}>
                  <span>
                    {item.name} &times; {item.qty}
                  </span>
                  <strong>{formatCurrency(item.price * item.qty)}</strong>
                </div>
              ))}
            </div>
            <div className="summary-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="total-row">
                <span>Shipping</span>
                <span>
                  {shipping === null
                    ? 'Enter PIN to calculate'
                    : shipping === 0
                      ? 'Free'
                      : formatCurrency(shipping)}
                </span>
              </div>
              {activeZoneCharge && (
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '-0.2rem', marginBottom: '0.3rem' }}>
                  {activeZoneCharge.title} ({isGujaratZone ? 'Gujarat' : 'Out of State'})
                </div>
              )}
              <div className="total-row grand-total">
                <span>Total Amount</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </GlobalCard>
        </div>
      ) : (
        <div className="confirmation-box">
          <div className="confirm-icon" aria-hidden="true">
            &#10003;
          </div>
          <h3>
            {confirmedOrder.paymentMethod === 'RAZORPAY' &&
            confirmedOrder.paymentStatus === 'Pending'
              ? 'Order Created — Awaiting Payment Verification'
              : 'Order Confirmed!'}
          </h3>
          <p className="confirm-subtitle">
            Thank you for shopping with <strong>Optional Motors</strong>.
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '1rem',
            }}
          >
            <GlobalBadge tone="info">
              Order Status: {confirmedOrder.orderStatus}
            </GlobalBadge>
            <GlobalBadge
              tone={
                confirmedOrder.paymentStatus === 'Paid' ? 'success' : 'warning'
              }
            >
              Payment ({confirmedOrder.paymentMethod}):{' '}
              {confirmedOrder.paymentStatus}
            </GlobalBadge>
          </div>
          <div className="confirm-details">
            <div>
              <strong>Order ID:</strong> {confirmedOrder.orderNumber}
            </div>
            {confirmedOrder.paymentDetails?.razorpayOrderId && (
              <div>
                <strong>Razorpay Order Ref:</strong>{' '}
                <code>{confirmedOrder.paymentDetails.razorpayOrderId}</code>
              </div>
            )}
            <div>
              <strong>Customer:</strong> {confirmedOrder.customer.name} (
              {confirmedOrder.customer.mobile})
            </div>
            <div>
              <strong>Email:</strong> {confirmedOrder.customer.email}
            </div>
            <div>
              <strong>Delivery Address:</strong>{' '}
              {confirmedOrder.customer.address}, {confirmedOrder.customer.city},{' '}
              {confirmedOrder.customer.state} - {confirmedOrder.customer.pin}
            </div>
            <div>
              <strong>Items:</strong>{' '}
              {confirmedOrder.items
                .map((i) => `${i.name} (x${i.qty})`)
                .join(', ')}
            </div>
            <div>
              <strong>Total Amount:</strong>{' '}
              {formatCurrency(confirmedOrder.total)}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            {user && (
              <Link to="/account/orders" onClick={handleClose}>
                <GlobalButton variant="outline">Track My Orders</GlobalButton>
              </Link>
            )}
            <GlobalButton variant="primary" onClick={handleClose}>
              Continue Shopping
            </GlobalButton>
          </div>
        </div>
      )}
    </GlobalModal>
  );
}
