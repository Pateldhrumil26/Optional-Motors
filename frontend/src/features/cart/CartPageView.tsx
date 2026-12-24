import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  EmptyState,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  GlobalProgressBar,
} from '@/components/ui';
import {
  calculateCartPricingApi,
  fetchPublicOffersApi,
  type CartPricingResponse,
  type PublicOfferItem,
} from '@/services/discounts.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateTotals,
  formatCurrency,
} from '@/utils/format';

export function CartPageView() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = Boolean(user && accessToken);
  const cart = useStorefrontStore((s) => s.cart);
  const updateCartQty = useStorefrontStore((s) => s.updateCartQty);
  const removeFromCart = useStorefrontStore((s) => s.removeFromCart);
  const clearCart = useStorefrontStore((s) => s.clearCart);
  const showToast = useStorefrontStore((s) => s.showToast);

  const siteMasters = useStorefrontStore((s) => s.siteMasters);
  const hasZoneCharges = Boolean(
    siteMasters?.['shipping-charges']?.some((m) => m.isActive),
  );

  const [pricing, setPricing] = useState<CartPricingResponse | null>(null);
  const [offers, setOffers] = useState<PublicOfferItem[]>([]);

  useEffect(() => {
    void fetchPublicOffersApi()
      .then((list) => setOffers(list))
      .catch(() => {});
  }, []);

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

  const fallback = calculateTotals(cart);
  const subtotal = pricing ? pricing.originalSubtotal : fallback.subtotal;
  const discountTotal = pricing ? pricing.discountTotal : 0;
  const shipping = pricing ? pricing.shipping : fallback.shipping;
  const total = pricing ? pricing.finalTotal : fallback.total;
  const effectiveSub = Math.max(0, subtotal - discountTotal);
  const freeProgress = Math.min(
    100,
    Math.round((effectiveSub / FREE_SHIPPING_THRESHOLD) * 100),
  );
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - effectiveSub);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Shopping Cart' }]}
        />

        <div className="portal-page-header" style={{ margin: '0.65rem 0 1rem' }}>
          <div>
            <h1>Shopping Cart</h1>
            <p>Review your selected luminaires before checkout.</p>
          </div>
          {cart.length > 0 && (
            <GlobalButton variant="ghost" size="sm" onClick={clearCart}>
              <Trash2 size={14} /> Clear Cart
            </GlobalButton>
          )}
        </div>

        {cart.length === 0 ? (
          <GlobalCard variant="basic" padding="lg">
            <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
              <EmptyState message="Your shopping cart is empty." />
              <div style={{ marginTop: '1rem' }}>
                <Link to="/products">
                  <GlobalButton variant="primary">
                    <ShoppingBag size={16} /> Browse Products
                  </GlobalButton>
                </Link>
              </div>
            </div>
          </GlobalCard>
        ) : (
          <div className="checkout-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {cart.map((item) => (
                <GlobalCard key={item.id} variant="basic" padding="md">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0, flex: '1 1 200px' }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: 72,
                          height: 72,
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-sm)',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <Link
                          to="/products/$productId"
                          params={{ productId: item.id }}
                          style={{ fontWeight: 700, color: 'inherit', overflowWrap: 'anywhere' }}
                        >
                          {item.name}
                        </Link>
                        <p style={{ color: 'var(--accent)', fontWeight: 700, marginTop: '0.2rem' }}>
                          {formatCurrency(item.price)}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.85rem', flexWrap: 'wrap', flex: '0 1 auto' }}>
                      <div className="qty-box">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQty(item.id, -1)}
                        >
                          -
                        </button>
                        <span className="qty-value">{item.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQty(item.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong>{formatCurrency(item.price * item.qty)}</strong>
                      <GlobalButton
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </GlobalButton>
                    </div>
                  </div>
                </GlobalCard>
              ))}
            </div>

            <GlobalCard variant="info" padding="lg">
              <h3 style={{ marginBottom: '0.75rem' }}>Cart Summary</h3>
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  {remainingForFree === 0
                    ? 'You unlocked FREE express shipping!'
                    : `Add ${formatCurrency(remainingForFree)} more for FREE shipping`}
                </p>
                <GlobalProgressBar value={freeProgress} />
              </div>

              {offers.length > 0 && (
                <div
                  style={{
                    marginBottom: '1rem',
                    padding: '0.65rem 0.8rem',
                    borderRadius: 0,
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                    fontSize: '0.82rem',
                  }}
                >
                  <strong style={{ color: 'var(--accent)' }}>Available Discount Offers</strong>
                  {offers.map((offer) => {
                    const remaining = Math.max(0, offer.minPurchase - subtotal);
                    const unlocked = remaining === 0;
                    return (
                      <div
                        key={offer.id}
                        style={{
                          color: unlocked ? '#16a34a' : 'var(--text-primary)',
                          fontWeight: 500,
                        }}
                      >
                        {unlocked
                          ? `✓ ${offer.name} — ${offer.discountPercent}% OFF unlocked!`
                          : `Add ${formatCurrency(remaining)} more to get ${offer.discountPercent}% OFF (${offer.name} on ${formatCurrency(offer.minPurchase)}+)`}
                      </div>
                    );
                  })}
                </div>
              )}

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
                    {hasZoneCharges
                      ? 'Calculated at checkout'
                      : shipping === 0
                        ? 'Free'
                        : formatCurrency(shipping)}
                  </span>
                </div>
                <div className="total-row grand-total">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <GlobalButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    if (!isAuthenticated) {
                      showToast('Please sign in to proceed to checkout.');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      void navigate({
                        to: '/login',
                        search: { redirect: '/checkout' },
                      });
                      return;
                    }
                    void navigate({ to: '/checkout' });
                  }}
                >
                  Proceed to Checkout <ArrowRight size={16} />
                </GlobalButton>
                <Link to="/products">
                  <GlobalButton variant="outline" fullWidth>
                    Continue Shopping
                  </GlobalButton>
                </Link>
              </div>
            </GlobalCard>
          </div>
        )}
      </div>
    </section>
  );
}
