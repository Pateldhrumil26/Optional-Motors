import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Award,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  Skeleton,
} from '@/components/ui';
import { fetchProductById, fetchProducts } from '@/services/storefront.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ProductDetailsViewProps {
  productId: string;
}

export function ProductDetailsView({ productId }: ProductDetailsViewProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = Boolean(user && accessToken);
  const addToCart = useStorefrontStore((s) => s.addToCart);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setQty(1);
    setActiveImgIdx(0);
    void Promise.all([fetchProductById(productId), fetchProducts()])
      .then(([item, all]) => {
        setProduct(item);
        setRelated(
          all
            .filter((p) => p.id !== item.id && p.category === item.category)
            .slice(0, 4),
        );
      })
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Could not load product details',
        ),
      )
      .finally(() => setLoading(false));
  }, [productId]);

  const handleAdd = () => {
    if (!product) return;
    for (let i = 0; i < qty; i++) {
      addToCart(product, i === 0);
    }
    showToast(`Added ${qty} × "${product.name}" to cart`);
  };

  const handleBuyNow = async () => {
    if (!product) return;
    for (let i = 0; i < qty; i++) {
      addToCart(product, false);
    }
    if (!isAuthenticated) {
      showToast('Please sign in to buy this product.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await navigate({ to: '/login', search: { redirect: '/checkout' } });
      return;
    }
    await navigate({ to: '/checkout' });
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <Skeleton height="440px" />
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="section">
        <div className="container">
          <GlobalAlert tone="danger" title="Product Unavailable">
            {error || 'Product not found'}
          </GlobalAlert>
          <div style={{ marginTop: '1.25rem' }}>
            <Link to="/products">
              <GlobalButton variant="outline">
                <ArrowLeft size={16} /> Back to Collections
              </GlobalButton>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const inStock = product.inStock !== false;
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [product.image];
  const activeImage = gallery[activeImgIdx] || product.image;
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
      : (product.discountPercent ?? 0);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Collections', href: '/products' },
            { label: product.name },
          ]}
        />

        <div
          className="about-grid"
          style={{ marginTop: '1.75rem', alignItems: 'start' }}
        >
          {/* Left Square Prestige Media Gallery */}
          <div data-reveal="">
            <div
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                aspectRatio: '1 / 1',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={activeImage}
                alt={product.name}
                className="zoom-image"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>

            {gallery.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  gap: '0.65rem',
                  marginTop: '0.85rem',
                  flexWrap: 'wrap',
                }}
              >
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    style={{
                      padding: 0,
                      width: 68,
                      height: 68,
                      border:
                        idx === activeImgIdx
                          ? '1.5px solid var(--text-primary)'
                          : '1px solid var(--border-color)',
                      background: 'var(--bg-secondary)',
                      cursor: 'pointer',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} ${idx + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Prestige Specification & Purchase Column */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.1rem',
            }}
            data-reveal=""
          >
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <GlobalBadge tone="info">{product.category}</GlobalBadge>
              {product.vehicleType && (
                <GlobalBadge tone="info">{product.vehicleType}</GlobalBadge>
              )}
              <GlobalBadge tone={inStock ? 'success' : 'danger'}>
                {inStock ? 'In Stock' : 'Sold Out'}
              </GlobalBadge>
              {pct > 0 && <GlobalBadge tone="danger">{pct}% OFF</GlobalBadge>}
              {product.bogoLabel && (
                <GlobalBadge tone="accent">{product.bogoLabel}</GlobalBadge>
              )}
            </div>

            <h1
              style={{
                fontSize: 'clamp(1.45rem, 2.6vw, 2rem)',
                fontWeight: 400,
                letterSpacing: '0.08em',
                lineHeight: 1.25,
              }}
            >
              {product.name}
            </h1>

            <div
              style={{
                paddingBottom: '1.1rem',
                borderBottom: '1px solid var(--border-color)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontSize: '1.45rem',
                    fontWeight: 500,
                    letterSpacing: '0.04em',
                    color: anchorPrice
                      ? 'var(--sale-red)'
                      : 'var(--text-primary)',
                  }}
                >
                  {formatCurrency(finalPrice)}
                </span>
                {anchorPrice && (
                  <span
                    style={{
                      fontSize: '1.02rem',
                      color: 'var(--text-muted)',
                      textDecoration: 'line-through',
                    }}
                  >
                    {formatCurrency(anchorPrice)}
                  </span>
                )}
              </div>
              {(savings > 0 || product.appliedDiscountName) && (
                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--brass)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginTop: '0.35rem',
                  }}
                >
                  {savings > 0 ? `Save ${formatCurrency(savings)}` : ''}
                  {product.appliedDiscountName
                    ? `${savings > 0 ? ' • ' : ''}${product.appliedDiscountName}`
                    : ''}
                </p>
              )}
              <p
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  marginTop: '0.25rem',
                }}
              >
                Inclusive of all taxes. Free shipping on orders over ₹2,999.
              </p>
            </div>

            <p
              style={{
                color: 'var(--text-secondary)',
                lineHeight: 1.72,
                fontSize: '0.94rem',
              }}
            >
              {product.description}
            </p>

            {(product.sku || product.brand || product.compatibleModels) && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '0.75rem',
                  padding: '0.95rem 1rem',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.84rem',
                }}
              >
                {product.sku && (
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.68rem',
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                      }}
                    >
                      SKU
                    </span>
                    <strong>{product.sku}</strong>
                  </div>
                )}
                {product.brand && (
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.68rem',
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                      }}
                    >
                      Brand
                    </span>
                    <strong>{product.brand}</strong>
                  </div>
                )}
                {product.compatibleModels && (
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.68rem',
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                      }}
                    >
                      Specifications
                    </span>
                    <strong>{product.compatibleModels}</strong>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
              <span
                style={{
                  fontWeight: 500,
                  fontSize: '0.75rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                }}
              >
                Quantity
              </span>
              <div className="qty-box">
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={13} />
                </button>
                <span className="qty-value">{qty}</span>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '0.75rem',
                marginTop: '0.25rem',
              }}
            >
              <GlobalButton
                variant="outline"
                size="lg"
                disabled={!inStock}
                leftIcon={<ShoppingBag size={16} strokeWidth={1.5} />}
                onClick={handleAdd}
              >
                Add to Cart
              </GlobalButton>
              <GlobalButton
                variant="primary"
                size="lg"
                disabled={!inStock}
                leftIcon={<Zap size={16} strokeWidth={1.5} />}
                onClick={() => void handleBuyNow()}
              >
                Buy It Now
              </GlobalButton>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '0.75rem',
                paddingTop: '1rem',
                marginTop: '0.25rem',
                borderTop: '1px solid var(--border-color)',
                fontSize: '0.76rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Truck size={15} strokeWidth={1.5} />
                <span>24h Dispatch</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Award size={15} strokeWidth={1.5} />
                <span>2-Year Warranty</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <ShieldCheck size={15} strokeWidth={1.5} />
                <span>COD &amp; Razorpay</span>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div
            style={{
              marginTop: '4rem',
              paddingTop: '3rem',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div className="section-header section-header--center" data-reveal="">
              <span className="section-tag">Pair With Your Build</span>
              <h2 className="section-title">
                You May Also <strong>Like</strong>
              </h2>
            </div>
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
