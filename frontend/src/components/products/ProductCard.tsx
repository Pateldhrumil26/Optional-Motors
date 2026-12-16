import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingCart, Zap } from 'lucide-react';
import { GlobalButton, GlobalCard } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const addToCart = useStorefrontStore((s) => s.addToCart);
  const openCheckout = useStorefrontStore((s) => s.openCheckout);
  const showToast = useStorefrontStore((s) => s.showToast);

  const handleBuyNow = () => {
    if (!user) {
      addToCart(product, false);
      showToast('Please sign in to buy this product.');
      void navigate({ to: '/login', search: { redirect: '/checkout' } });
      return;
    }
    openCheckout(product);
  };

  return (
    <GlobalCard
      variant="product"
      padding="none"
      hoverable
      className="product-card"
      data-id={product.id}
    >
      <Link
        to="/products/$productId"
        params={{ productId: product.id }}
        className="product-media"
        style={{ display: 'block' }}
      >
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-category-pill">{product.category}</span>
      </Link>
      <div className="product-body">
        <Link
          to="/products/$productId"
          params={{ productId: product.id }}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <h3 className="product-title">{product.name}</h3>
        </Link>
        <p className="product-desc">{product.description}</p>
        <div className="product-price-row">
          {(() => {
            const finalPrice = product.discountedPrice ?? product.price;
            const anchorPrice =
              product.mrp && product.mrp > finalPrice
                ? product.mrp
                : product.price > finalPrice
                  ? product.price
                  : null;
            const savings = anchorPrice ? anchorPrice - finalPrice : 0;
            const pct =
              anchorPrice && anchorPrice > 0
                ? Math.round((savings / anchorPrice) * 100)
                : 0;
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span className="product-price">{formatCurrency(finalPrice)}</span>
                  {anchorPrice && (
                    <span
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--text-muted)',
                        textDecoration: 'line-through',
                      }}
                    >
                      {formatCurrency(anchorPrice)}
                    </span>
                  )}
                  {pct > 0 && (
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: '#22c55e',
                      }}
                    >
                      {pct}% OFF
                    </span>
                  )}
                </div>
                {(savings > 0 || product.bogoLabel) && (
                  <span style={{ fontSize: '0.74rem', color: 'var(--accent)', fontWeight: 600 }}>
                    {product.bogoLabel
                      ? product.bogoLabel
                      : `Save ${formatCurrency(savings)}${product.appliedDiscountName ? ` • ${product.appliedDiscountName}` : ''}`}
                  </span>
                )}
              </div>
            );
          })()}
        </div>
        <div className="product-actions">
          <GlobalButton
            variant="secondary"
            size="sm"
            leftIcon={<ShoppingCart size={15} />}
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </GlobalButton>
          <GlobalButton
            variant="primary"
            size="sm"
            leftIcon={<Zap size={15} />}
            onClick={handleBuyNow}
          >
            Buy Now
          </GlobalButton>
        </div>
      </div>
    </GlobalCard>
  );
}
