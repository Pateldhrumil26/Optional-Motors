import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import {
  EmptyState,
  GlobalAlert,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  Spinner,
} from '@/components/ui';
import { fetchMyAddressesApi } from '@/services/account.service';
import {
  calculateCartPricingApi,
  type CartPricingResponse,
} from '@/services/discounts.service';
import {
  createOrder,
  fetchRazorpayConfig,
  verifyOrderPayment,
} from '@/services/storefront.service';
import {
  fetchCheckoutPoliciesApi,
  type LegalPageItem,
} from '@/services/legal.service';
import {
  checkServiceabilityApi,
  lookupPincodeApi,
} from '@/services/shipping.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type {
  CustomerAddress,
  OrderCustomer,
  PaymentMethod,
  ServiceabilityResult,
} from '@/types';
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

export function CheckoutPageView() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const cart = useStorefrontStore((s) => s.cart);
  const clearCart = useStorefrontStore((s) => s.clearCart);
  const showToast = useStorefrontStore((s) => s.showToast);
  const siteMasters = useStorefrontStore((s) => s.siteMasters);

  const [customer, setCustomer] = useState<OrderCustomer>(INITIAL_CUSTOMER);
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [pricing, setPricing] = useState<CartPricingResponse | null>(null);
  const [serviceability, setServiceability] =
    useState<ServiceabilityResult | null>(null);
  const [selectedCourierId, setSelectedCourierId] = useState<number | null>(
    null,
  );
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [checkoutPolicies, setCheckoutPolicies] = useState<LegalPageItem[]>([]);
  const [acceptedLegalTerms, setAcceptedLegalTerms] = useState(false);
  const [idempotencyKey] = useState<string>(makeIdempotencyKey);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (initialized && !user) {
      void navigate({ to: '/login', search: { redirect: '/checkout' } });
    }
  }, [initialized, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setCustomer((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
      mobile: prev.mobile || user.phone || '',
    }));

    void fetchMyAddressesApi()
      .then((list) => {
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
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
        // ignore address fetch errors
      });
  }, [user]);

  useEffect(() => {
    if (cart.length === 0) {
      setPricing(null);
      return;
    }
    void calculateCartPricingApi({
      items: cart.map((i) => ({ productId: i.id, qty: i.qty })),
    })
      .then((res) => setPricing(res))
      .catch(() => setPricing(null));
  }, [cart]);

  useEffect(() => {
    void fetchCheckoutPoliciesApi()
      .then((list) => setCheckoutPolicies(list))
      .catch(() => setCheckoutPolicies([]));
  }, []);

  useEffect(() => {
    const pin = customer.pin.trim();
    if (!/^\d{6}$/.test(pin) || cart.length === 0) {
      setServiceability(null);
      setSelectedCourierId(null);
      setShippingError(null);
      return;
    }

    let cancelled = false;
    setLoadingShipping(true);
    setShippingError(null);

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

    void checkServiceabilityApi({
      deliveryPincode: pin,
      paymentMethod,
      items: cart.map((i) => ({ productId: i.id, qty: i.qty })),
    })
      .then((res) => {
        if (cancelled) return;
        setServiceability(res);
        setSelectedCourierId((prev) => {
          if (prev && res.couriers.some((c) => c.courierCompanyId === prev)) {
            return prev;
          }
          return (
            res.recommendedCourier?.courierCompanyId ??
            res.couriers[0]?.courierCompanyId ??
            null
          );
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setServiceability(null);
        setSelectedCourierId(null);
        setShippingError(
          err instanceof Error
            ? err.message
            : 'Unable to check delivery availability for this PIN code.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingShipping(false);
      });

    return () => {
      cancelled = true;
    };
  }, [customer.pin, paymentMethod, cart]);

  if (!initialized || !user) {
    return (
      <section className="section">
        <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Spinner size={34} />
        </div>
      </section>
    );
  }

  const fallback = calculateTotals(cart);
  const subtotal = pricing ? pricing.originalSubtotal : fallback.subtotal;
  const discountTotal = pricing ? pricing.discountTotal : 0;
  const selectedCourier =
    serviceability?.couriers.find(
      (c) => c.courierCompanyId === selectedCourierId,
    ) ||
    serviceability?.recommendedCourier ||
    null;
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
  const masterShippingAmount =
    activeZoneCharge && typeof activeZoneCharge.data?.charge === 'number'
      ? Math.round(activeZoneCharge.data.charge)
      : null;

  const shipping =
    masterShippingAmount !== null
      ? masterShippingAmount
      : !hasLocationInput && masterZoneCharges.some((m) => m.isActive)
        ? null
        : selectedCourier
          ? Math.round(selectedCourier.rate)
          : pricing
            ? pricing.shipping
            : fallback.shipping;
  const total = Math.max(
    0,
    (pricing ? pricing.subtotalAfterDiscount : subtotal) + (shipping ?? 0),
  );

  const applySavedAddress = (addr: CustomerAddress) => {
    setCustomer({
      name: addr.fullName,
      mobile: addr.phone,
      email: user.email,
      address: addr.addressLine,
      city: addr.city,
      state: addr.state,
      pin: addr.postalCode,
    });
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (customer.name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!/^\d{10}$/.test(customer.mobile.trim())) {
      next.mobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (customer.address.trim().length < 5) {
      next.address = 'Enter your full street address.';
    }
    if (customer.city.trim().length < 2) next.city = 'Enter your city.';
    if (customer.state.trim().length < 2) next.state = 'Enter your state.';
    if (!/^\d{6}$/.test(customer.pin.trim())) {
      next.pin = 'Enter a valid 6-digit PIN code.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || cart.length === 0) return;
    if (checkoutPolicies.length > 0 && !acceptedLegalTerms) {
      setSubmitError(
        'Please accept the Terms & Conditions, Privacy Policy, Return Policy, and Refund Policy to place your order.',
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const order = await createOrder({
        customer: {
          name: customer.name.trim(),
          mobile: customer.mobile.trim(),
          email: customer.email.trim(),
          address: customer.address.trim(),
          city: customer.city.trim(),
          state: customer.state.trim(),
          pin: customer.pin.trim(),
        },
        items: cart.map((item) => ({ productId: item.id, qty: item.qty })),
        paymentMethod,
        courierId: selectedCourier?.courierCompanyId,
        acceptedLegalTerms: true,
        acceptedLegalSlugs: checkoutPolicies.map((p) => p.slug),
        idempotencyKey,
      });

      if (paymentMethod === 'RAZORPAY') {
        const rzpOrderId = order.paymentDetails?.razorpayOrderId;
        if (!rzpOrderId) {
          clearCart();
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
            customerName: customer.name.trim(),
            customerEmail: customer.email.trim(),
            customerPhone: customer.mobile.trim(),
          });
          const verifiedOrder = await verifyOrderPayment(order.id, {
            razorpayOrderId: paymentRes.razorpay_order_id,
            razorpayPaymentId: paymentRes.razorpay_payment_id,
            razorpaySignature: paymentRes.razorpay_signature,
          });
          clearCart();
          showToast(`Payment successful! Order ${verifiedOrder.orderNumber} confirmed.`);
          await navigate({
            to: '/account/orders/$orderId',
            params: { orderId: verifiedOrder.id },
          });
        } catch (payErr) {
          clearCart();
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
        clearCart();
        showToast(`Order ${order.orderNumber} confirmed!`);
        await navigate({
          to: '/account/orders/$orderId',
          params: { orderId: order.id },
        });
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not place order.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Cart', href: '/cart' },
            { label: 'Checkout' },
          ]}
        />

        <div className="portal-page-header" style={{ margin: '1rem 0 1.5rem' }}>
          <div>
            <h1>Checkout</h1>
            <p>Enter shipping details and select your payment method.</p>
          </div>
        </div>

        {cart.length === 0 ? (
          <GlobalCard variant="basic" padding="lg">
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <EmptyState message="Your cart is empty. Add products before checking out." />
              <div style={{ marginTop: '1rem' }}>
                <Link to="/products">
                  <GlobalButton variant="primary">Browse Products</GlobalButton>
                </Link>
              </div>
            </div>
          </GlobalCard>
        ) : (
          <div className="checkout-grid">
            <GlobalCard variant="basic" padding="lg">
              {savedAddresses.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    Use a Saved Address:
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {savedAddresses.map((addr) => (
                      <GlobalButton
                        key={addr.id}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => applySavedAddress(addr)}
                      >
                        {addr.fullName} — {addr.city}
                      </GlobalButton>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="checkout-form" noValidate>
                <GlobalInput
                  id="chkName"
                  label="Full Name"
                  required
                  value={customer.name}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, name: e.target.value }))
                  }
                  error={errors.name}
                />

                <div className="form-row">
                  <GlobalInput
                    id="chkMobile"
                    type="tel"
                    label="Mobile Number"
                    required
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
                    id="chkEmail"
                    type="email"
                    label="Email Address"
                    required
                    value={customer.email}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, email: e.target.value }))
                    }
                    error={errors.email}
                  />
                </div>

                <GlobalInput
                  id="chkAddress"
                  label="Street Address"
                  required
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, address: e.target.value }))
                  }
                  error={errors.address}
                />

                <div className="form-row form-row-3">
                  <GlobalInput
                    id="chkCity"
                    label="City"
                    required
                    value={customer.city}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, city: e.target.value }))
                    }
                    error={errors.city}
                  />
                  <GlobalInput
                    id="chkState"
                    label="State"
                    required
                    value={customer.state}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, state: e.target.value }))
                    }
                    error={errors.state}
                  />
                  <GlobalInput
                    id="chkPin"
                    label="PIN Code"
                    required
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

                <div style={{ margin: '0.5rem 0 1rem' }}>
                  <label className="field-label" style={{ display: 'block', marginBottom: '0.45rem' }}>
                    Courier &amp; Delivery Options
                  </label>
                  {!/^\d{6}$/.test(customer.pin.trim()) ? (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                      Enter a 6-digit PIN code above to check live courier rates and estimated delivery dates.
                    </p>
                  ) : loadingShipping ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Spinner size={16} /> Checking live Shiprocket courier rates for {customer.pin}...
                    </div>
                  ) : shippingError ? (
                    <GlobalAlert tone="warning">{shippingError}</GlobalAlert>
                  ) : serviceability && serviceability.couriers.length > 0 ? (
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                      {serviceability.couriers.slice(0, 5).map((courier) => {
                        const isSelected =
                          selectedCourier?.courierCompanyId ===
                          courier.courierCompanyId;
                        const isRecommended =
                          serviceability.recommendedCourier
                            ?.courierCompanyId === courier.courierCompanyId;
                        return (
                          <button
                            key={courier.courierCompanyId}
                            type="button"
                            onClick={() =>
                              setSelectedCourierId(courier.courierCompanyId)
                            }
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '0.75rem',
                              padding: '0.7rem 0.9rem',
                              borderRadius: '10px',
                              border: isSelected
                                ? '1.5px solid var(--accent)'
                                : '1px solid var(--border-color)',
                              background: isSelected
                                ? 'rgba(249, 115, 22, 0.08)'
                                : 'var(--bg-surface)',
                              textAlign: 'left',
                              cursor: 'pointer',
                              width: '100%',
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                                {courier.courierName}{' '}
                                {isRecommended && (
                                  <span style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 700, marginLeft: '0.35rem' }}>
                                    Recommended
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {courier.etd
                                  ? `Est. delivery: ${courier.etd}`
                                  : courier.estimatedDeliveryDays
                                    ? `Est. delivery in ${courier.estimatedDeliveryDays} days`
                                    : 'Standard delivery'}
                                {courier.isSurface ? ' · Surface' : ' · Air'}
                              </div>
                            </div>
                            <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                              {formatCurrency(Math.round(courier.rate))}
                            </strong>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <GlobalAlert tone="warning">
                      No courier partners available for PIN {customer.pin} with {paymentMethod}.
                    </GlobalAlert>
                  )}
                </div>

                <div style={{ margin: '0.5rem 0 1rem' }}>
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
                        Pay when your order arrives
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`payment-option${paymentMethod === 'RAZORPAY' ? ' active' : ''}`}
                      onClick={() => setPaymentMethod('RAZORPAY')}
                    >
                      <strong>Online Payment (Razorpay)</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Proceed to Payment Verification Page
                      </span>
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    margin: '0.75rem 0 1rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-secondary)',
                  }}
                >
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      lineHeight: 1.5,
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
                      {(checkoutPolicies.length > 0
                        ? checkoutPolicies
                        : [
                            { slug: 'terms-and-conditions', title: 'Terms & Conditions' },
                            { slug: 'privacy-policy', title: 'Privacy Policy' },
                            { slug: 'return-policy', title: 'Return Policy' },
                            { slug: 'refund-policy', title: 'Refund Policy' },
                          ]
                      ).map((policy, idx, arr) => (
                        <span key={policy.slug}>
                          <Link
                            to="/legal/$slug"
                            params={{ slug: policy.slug }}
                            target="_blank"
                            style={{
                              color: 'var(--accent)',
                              fontWeight: 600,
                              textDecoration: 'underline',
                            }}
                          >
                            {policy.title}
                          </Link>
                          {idx < arr.length - 1 ? ', ' : '.'}
                        </span>
                      ))}
                    </span>
                  </label>
                </div>

                {submitError && (
                  <div style={{ marginBottom: '0.85rem' }}>
                    <GlobalAlert tone="danger">{submitError}</GlobalAlert>
                  </div>
                )}

                <GlobalButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={!acceptedLegalTerms}
                  loading={submitting}
                >
                  {paymentMethod === 'RAZORPAY'
                    ? 'Continue to Payment'
                    : 'Confirm & Place Order'}
                </GlobalButton>
              </form>
            </GlobalCard>

            <GlobalCard variant="info" padding="lg" className="order-summary">
              <h3>Order Summary</h3>
              <div className="summary-items">
                {cart.map((item) => (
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
                {discountTotal > 0 && (
                  <div className="total-row" style={{ color: '#22c55e' }}>
                    <span>Discount Savings</span>
                    <span>-{formatCurrency(discountTotal)}</span>
                  </div>
                )}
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
                {activeZoneCharge ? (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '-0.25rem', marginBottom: '0.35rem' }}>
                    {activeZoneCharge.title} ({isGujaratZone ? 'Gujarat' : 'Out of State'})
                  </div>
                ) : selectedCourier ? (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '-0.25rem', marginBottom: '0.35rem' }}>
                    Via {selectedCourier.courierName}
                    {selectedCourier.etd ? ` · Est. ${selectedCourier.etd}` : ''}
                  </div>
                ) : null}
                <div className="total-row grand-total">
                  <span>Total Amount</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </GlobalCard>
          </div>
        )}
      </div>
    </section>
  );
}
