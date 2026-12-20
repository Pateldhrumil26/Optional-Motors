import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingBag, Zap } from 'lucide-react';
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
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = Boolean(user && accessToken);
  const addToCart = useStorefrontStore((s) => s.addToCart);
  const openCheckout = useStorefrontStore((s) => s.openCheckout);
  const showToast = useStorefrontStore((s) => s.showToast);

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      addToCart(product, false);
      showToast('Please sign in to buy this product.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void navigate({ to: '/login', search: { redirect: '/checkout' } });
      return;
    }
    openCheckout(product);
  };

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

  const secondaryImage =
    product.images && product.images.length > 1
      ? product.images.find((img) => img && img !== product.image) || null
      : null;

  return (
    <article
      className="product-card group"
      data-id={product.id}
      data-reveal=""
    >
      <div className="product-card__figure">
        <div className="product-badges">
          {pct > 0 && <span className="badge--on-sale">{pct}%OFF</span>}
          {product.bogoLabel && (
            <span className="badge--on-sale">{product.bogoLabel}</span>
          )}
          <span className="product-category-pill">{product.category}</span>
        </div>

        <Link
          to="/products/$productId"
          params={{ productId: product.id }}
          className={`product-media${secondaryImage ? ' product-media--has-secondary' : ''}`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="product-media__img-primary"
          />
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt={product.name}
              loading="lazy"
              className="product-media__img-secondary"
            />
          )}
        </Link>

        <div className="product-quick-bar">
          <button
            type="button"
            className="product-quick-btn product-quick-btn--cart"
            onClick={() => addToCart(product)}
          >
            <ShoppingBag size={13} strokeWidth={1.6} />
            <span>Add to Cart</span>
          </button>
          <button
            type="button"
            className="product-quick-btn product-quick-btn--buy"
            onClick={handleBuyNow}
          >
            <Zap size={13} strokeWidth={1.6} />
            <span>Buy Now</span>
          </button>
        </div>
      </div>

      <div className="product-body">
        <Link
          to="/products/$productId"
          params={{ productId: product.id }}
          style={{ textDecoration: 'none', color: 'inherit', width: '100%' }}
        >
          <h3 className="product-title" title={product.name}>
            {product.name}
          </h3>
        </Link>

        <p className="product-desc">{product.description}</p>

        <div className="product-price-row">
          <div className="product-price-wrap">
            <span
              className={`product-price${anchorPrice ? ' product-price--sale' : ''}`}
            >
              {formatCurrency(finalPrice)}
            </span>
            {anchorPrice && (
              <span className="product-price-compare">
                {formatCurrency(anchorPrice)}
              </span>
            )}
          </div>

          {savings > 0 && product.appliedDiscountName && (
            <span
              style={{
                fontSize: '0.7rem',
                color: 'var(--brass)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {product.appliedDiscountName}
            </span>
          )}
        </div>

        <div className="product-actions-mobile">
          <button
            type="button"
            className="product-quick-btn product-quick-btn--cart"
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </button>
          <button
            type="button"
            className="product-quick-btn product-quick-btn--buy"
            onClick={handleBuyNow}
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
