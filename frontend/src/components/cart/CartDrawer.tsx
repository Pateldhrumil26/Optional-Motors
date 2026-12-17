import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { GlobalButton } from '@/components/ui';
import {
  calculateCartPricingApi,
  fetchPublicOffersApi,
  type CartPricingResponse,
  type PublicOfferItem,
} from '@/services/discounts.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { calculateTotals, formatCurrency } from '@/utils/format';

export function CartDrawer() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isCartOpen = useStorefrontStore((s) => s.isCartOpen);
  const closeCart = useStorefrontStore((s) => s.closeCart);
  const cart = useStorefrontStore((s) => s.cart);
  const updateCartQty = useStorefrontStore((s) => s.updateCartQty);
  const removeFromCart = useStorefrontStore((s) => s.removeFromCart);
  const openCheckout = useStorefrontStore((s) => s.openCheckout);
  const showToast = useStorefrontStore((s) => s.showToast);
  const siteMasters = useStorefrontStore((s) => s.siteMasters);
  const hasZoneCharges = Boolean(
    siteMasters?.['shipping-charges']?.some((m) => m.isActive),
  );

  const [pricing, setPricing] = useState<CartPricingResponse | null>(null);
  const [offers, setOffers] = useState<PublicOfferItem[]>([]);

  useEffect(() => {
    if (!isCartOpen) return;
    void fetchPublicOffersApi()
      .then((list) => setOffers(list))
      .catch(() => {});
  }, [isCartOpen]);

  useEffect(() => {
    if (!isCartOpen || cart.length === 0) {
      if (cart.length === 0) setPricing(null);
      return;
    }
    void calculateCartPricingApi({
      items: cart.map((i) => ({ productId: i.id, qty: i.qty })),
    })
      .then((res) => setPricing(res))
      .catch(() => setPricing(null));
  }, [isCartOpen, cart]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const fallback = calculateTotals(cart);
  const subtotal = pricing ? pricing.originalSubtotal : fallback.subtotal;
  const discountTotal = pricing ? pricing.discountTotal : 0;
  const shipping = pricing ? pricing.shipping : fallback.shipping;
  const total = pricing ? pricing.finalTotal : fallback.total;
  const pricedMap = new Map(
    (pricing?.items || []).map((p) => [p.productId, p]),
  );

  return (
    <>
      <div
        className={`drawer-backdrop${isCartOpen ? '' : ' hidden'}`}
        onClick={closeCart}
      />
      <aside
        className={`cart-drawer${isCartOpen ? ' open' : ''}`}
        aria-label="Shopping Cart"
        aria-hidden={!isCartOpen}
      >
        <div className="drawer-header">
          <h2>Your Cart ({totalItems})</h2>
          <button
            type="button"
            className="icon-close-btn"
            onClick={closeCart}
            aria-label="Close cart"
          >
            &times;
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <p className="empty-cart-msg">
              Your cart is empty. Add automotive accessories to get started!
            </p>
          ) : (
            cart.map((item) => {
              const priced = pricedMap.get(item.id);
              const lineOrig = priced ? priced.lineOriginalTotal : item.price * item.qty;
              const lineFinal = priced ? priced.lineFinalTotal : item.price * item.qty;
              const lineDisc = priced ? priced.lineDiscountAmount : 0;
              return (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div className="cart-item-info">
                  <h4>{item.name}</h4>
                  <p className="cart-item-price">
                    {formatCurrency(lineFinal)}
                    {lineDisc > 0 && (
                      <span
                        style={{
                          marginLeft: '0.45rem',
                          fontSize: '0.78rem',
                          color: 'var(--text-muted)',
                          textDecoration: 'line-through',
                        }}
                      >
                        {formatCurrency(lineOrig)}
                      </span>
                    )}
                  </p>
                  {priced?.appliedDiscountName && lineDisc > 0 && (
                    <p style={{ fontSize: '0.74rem', color: '#22c55e', fontWeight: 600 }}>
                      {priced.appliedDiscountName} (-{formatCurrency(lineDisc)})
                    </p>
                  )}
                  <div className="cart-item-controls">
                    <div className="qty-box">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(item.id, -1)}
                      >
                        -
                      </button>
                      <span className="qty-value">{item.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="remove-item-btn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
              );
            })
          )}
        </div>

        <div className="drawer-footer">
          {offers.length > 0 && cart.length > 0 && (
            <div
              style={{
                marginBottom: '0.75rem',
                padding: '0.6rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(255, 90, 31, 0.35)',
                backgroundColor: 'var(--accent-soft)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.3rem',
                fontSize: '0.78rem',
              }}
            >
              {offers.slice(0, 3).map((offer) => {
                const remaining = Math.max(0, offer.minPurchase - subtotal);
                const unlocked = remaining === 0;
                return (
                  <div
                    key={offer.id}
                    style={{
                      color: unlocked ? '#16a34a' : 'var(--text-primary)',
                      fontWeight: 600,
                    }}
                  >
                    {unlocked
                      ? `✓ ${offer.name} (${offer.discountPercent}% OFF) applied!`
                      : `Add ${formatCurrency(remaining)} more to get ${offer.discountPercent}% OFF (${offer.name} on ${formatCurrency(offer.minPurchase)}+)`}
                  </div>
                );
              })}
            </div>
          )}

          <div className="cart-totals">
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
                  : shipping === 0 && subtotal > 0
                    ? 'Free'
                    : formatCurrency(shipping)}
              </span>
            </div>
            <div className="total-row grand-total">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
          <GlobalButton
            variant="primary"
            fullWidth
            disabled={cart.length === 0}
            onClick={() => {
              if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
              }
              if (!user) {
                closeCart();
                showToast('Please sign in to place an order.');
                void navigate({ to: '/login', search: { redirect: '/checkout' } });
                return;
              }
              openCheckout(null);
            }}
          >
            Proceed to Checkout
          </GlobalButton>
          <div style={{ marginTop: '0.5rem' }}>
            <Link to="/cart" onClick={closeCart}>
              <GlobalButton variant="outline" size="sm" fullWidth>
                View Full Cart Page
              </GlobalButton>
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
