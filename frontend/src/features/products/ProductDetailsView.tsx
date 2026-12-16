import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Minus, Plus, ShoppingCart, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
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
  const addToCart = useStorefrontStore((s) => s.addToCart);
  const showToast = useStorefrontStore((s) => s.showToast);
  const masterCatalogs = useStorefrontStore((s) => s.siteMasters?.catalogs);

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
            .slice(0, 3),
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
    if (!user) {
      showToast('Please sign in to buy this product.');
      await navigate({ to: '/login', search: { redirect: '/checkout' } });
      return;
    }
    await navigate({ to: '/checkout' });
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <Skeleton height="360px" />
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
          <div style={{ marginTop: '1rem' }}>
            <Link to="/products">
              <GlobalButton variant="outline">
                <ArrowLeft size={16} /> Back to Products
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
  const discountPct =
    product.discountPercent ??
    (product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            { label: product.name },
          ]}
        />

        <div
          className="about-grid"
          style={{ marginTop: '1.25rem', alignItems: 'start' }}
        >
          <GlobalCard variant="basic" padding="md">
            <img
              src={activeImage}
              alt={product.name}
              style={{
                width: '100%',
                maxHeight: '420px',
                objectFit: 'contain',
                borderRadius: 'var(--radius-md)',
              }}
            />
            {gallery.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  gap: '0.6rem',
                  marginTop: '0.75rem',
                  justifyContent: 'center',
                }}
              >
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    style={{
                      padding: 4,
                      borderRadius: 8,
                      border:
                        idx === activeImgIdx
                          ? '2px solid var(--accent)'
                          : '1px solid var(--border-color)',
                      background: 'var(--bg-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} ${idx + 1}`}
                      style={{ width: 56, height: 56, objectFit: 'contain' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </GlobalCard>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <GlobalBadge tone="accent">{product.category}</GlobalBadge>
              {product.vehicleType && (
                <GlobalBadge tone="info">{product.vehicleType}</GlobalBadge>
              )}
              <GlobalBadge tone={inStock ? 'success' : 'danger'}>
                {inStock ? 'In Stock' : 'Out of Stock'}
              </GlobalBadge>
              {masterCatalogs
                ?.filter(
                  (c) =>
                    Array.isArray(c.data?.productIds) &&
                    c.data.productIds.includes(product.id),
                )
                .map((c) => (
                  <Link
                    key={c.id}
                    to="/catalog"
                    search={{ code: c.code }}
                    style={{ textDecoration: 'none' }}
                  >
                    <GlobalBadge tone="info">
                      Catalog: {c.title} &rarr;
                    </GlobalBadge>
                  </Link>
                ))}
            </div>

            <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', lineHeight: 1.15 }}>
              {product.name}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-heading)',
                    color: 'var(--accent)',
                  }}
                >
                  {formatCurrency(product.discountedPrice ?? product.price)}
                </span>
                {(() => {
                  const finalPrice = product.discountedPrice ?? product.price;
                  const anchor =
                    product.mrp && product.mrp > finalPrice
                      ? product.mrp
                      : product.price > finalPrice
                        ? product.price
                        : null;
                  const savings = anchor ? anchor - finalPrice : 0;
                  const pct =
                    anchor && anchor > 0
                      ? Math.round((savings / anchor) * 100)
                      : discountPct;
                  return (
                    <>
                      {anchor && (
                        <span
                          style={{
                            fontSize: '1.1rem',
                            color: 'var(--text-muted)',
                            textDecoration: 'line-through',
                          }}
                        >
                          {formatCurrency(anchor)}
                        </span>
                      )}
                      {pct > 0 && (
                        <GlobalBadge tone="success">{pct}% OFF</GlobalBadge>
                      )}
                      {product.bogoLabel && (
                        <GlobalBadge tone="accent">{product.bogoLabel}</GlobalBadge>
                      )}
                    </>
                  );
                })()}
              </div>
              {(() => {
                const finalPrice = product.discountedPrice ?? product.price;
                const anchor =
                  product.mrp && product.mrp > finalPrice
                    ? product.mrp
                    : product.price > finalPrice
                      ? product.price
                      : null;
                const savings = anchor ? anchor - finalPrice : 0;
                if (savings <= 0 && !product.appliedDiscountName) return null;
                return (
                  <span style={{ fontSize: '0.86rem', color: '#22c55e', fontWeight: 600 }}>
                    {savings > 0 ? `You save ${formatCurrency(savings)}` : ''}
                    {product.appliedDiscountName
                      ? `${savings > 0 ? ' • ' : ''}${product.appliedDiscountName}`
                      : ''}
                  </span>
                );
              })()}
            </div>

            {(product.sku || product.brand || product.compatibleModels) && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '0.6rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.86rem',
                }}
              >
                {product.sku && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>SKU: </span>
                    <code>{product.sku}</code>
                  </div>
                )}
                {product.brand && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Brand: </span>
                    <strong>{product.brand}</strong>
                  </div>
                )}
                {product.compatibleModels && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Fits: </span>
                    <strong>{product.compatibleModels}</strong>
                  </div>
                )}
              </div>
            )}

            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {product.description}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>Quantity</span>
              <div className="qty-box">
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={14} />
                </button>
                <span className="qty-value">{qty}</span>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              <GlobalButton
                variant="secondary"
                size="lg"
                disabled={!inStock}
                leftIcon={<ShoppingCart size={17} />}
                onClick={handleAdd}
              >
                Add to Cart
              </GlobalButton>
              <GlobalButton
                variant="primary"
                size="lg"
                disabled={!inStock}
                leftIcon={<Zap size={17} />}
                onClick={handleBuyNow}
              >
                Buy Now
              </GlobalButton>
            </div>

            <GlobalCard variant="info" padding="md">
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Free express shipping on orders above{' '}
                <strong>₹2,999</strong>. Cash on Delivery &amp; Razorpay online
                payments supported.
              </p>
            </GlobalCard>
          </div>
        </div>

        {related.length > 0 && (
          <div style={{ marginTop: '3rem' }}>
            <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
              Related {product.category}
            </h2>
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
