import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlobalButton, GlobalProgressBar } from '@/components/ui';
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

export function CartDrawer() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = Boolean(user && accessToken);
  const isCartOpen = useStorefrontStore((s) => s.isCartOpen);
  const closeCart = useStorefrontStore((s) => s.closeCart);
  const closeCheckout = useStorefrontStore((s) => s.closeCheckout);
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
  const effectiveSub = Math.max(0, subtotal - discountTotal);
  const freeProgress = Math.min(
    100,
    Math.round((effectiveSub / FREE_SHIPPING_THRESHOLD) * 100),
  );
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - effectiveSub);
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
          <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={17} strokeWidth={1.5} />
            <span>Cart ({totalItems})</span>
          </h2>
          <button
            type="button"
            className="icon-close-btn"
            onClick={closeCart}
            aria-label="Close cart"
          >
            &times;
          </button>
        </div>

        {cart.length > 0 && !hasZoneCharges && (
          <div
            style={{
              padding: '0.75rem 1.35rem',
              borderBottom: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
            }}
          >
            <p
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
                marginBottom: '0.4rem',
              }}
            >
              {remainingForFree === 0
                ? 'You are eligible for free express shipping'
                : `Spend ${formatCurrency(remainingForFree)} more for free shipping`}
            </p>
            <GlobalProgressBar value={freeProgress} />
          </div>
        )}

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="empty-cart-msg">
              <p style={{ textTransform: 'uppercase', letterSpacing: '0.14em', fontSize: '0.8rem', marginBottom: '1rem' }}>
                Your cart is empty
              </p>
              <GlobalButton variant="primary" size="sm" onClick={closeCart}>
                Continue Shopping
              </GlobalButton>
            </div>
          ) : (
            cart.map((item) => {
              const priced = pricedMap.get(item.id);
              const lineOrig = priced
                ? priced.lineOriginalTotal
                : item.price * item.qty;
              const lineFinal = priced
                ? priced.lineFinalTotal
                : item.price * item.qty;
              const lineDisc = priced ? priced.lineDiscountAmount : 0;
              return (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p className="cart-item-price">
                      <span
                        style={{
                          color: lineDisc > 0 ? 'var(--sale-red)' : undefined,
                        }}
                      >
                        {formatCurrency(lineFinal)}
                      </span>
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
                      <p
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--success)',
                          fontWeight: 500,
                          marginBottom: '0.35rem',
                        }}
                      >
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
                marginBottom: '0.85rem',
                padding: '0.65rem 0.8rem',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.3rem',
                fontSize: '0.76rem',
              }}
            >
              {offers.slice(0, 3).map((offer) => {
                const remaining = Math.max(0, offer.minPurchase - subtotal);
                const unlocked = remaining === 0;
                return (
                  <div
                    key={offer.id}
                    style={{
                      color: unlocked ? 'var(--success)' : 'var(--text-primary)',
                      fontWeight: 500,
                    }}
                  >
                    {unlocked
                      ? `✓ ${offer.name} (${offer.discountPercent}% OFF) applied`
                      : `Add ${formatCurrency(remaining)} more for ${offer.discountPercent}% OFF (${offer.name})`}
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
              <div className="total-row" style={{ color: 'var(--success)' }}>
                <span>Savings</span>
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
              if (!isAuthenticated) {
                closeCart();
                closeCheckout();
                showToast('Please sign in to proceed to checkout.');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                void navigate({ to: '/login', search: { redirect: '/checkout' } });
                return;
              }
              openCheckout(null);
            }}
          >
            Checkout
          </GlobalButton>
          <div style={{ marginTop: '0.55rem' }}>
            <Link to="/cart" onClick={closeCart}>
              <GlobalButton variant="outline" size="sm" fullWidth>
                View Cart
              </GlobalButton>
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
