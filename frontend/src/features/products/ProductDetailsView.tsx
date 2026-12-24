import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Award,
  FileText,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalSelect,
  GlobalTextarea,
  Skeleton,
} from '@/components/ui';
import { submitProductReviewApi } from '@/services/cms.service';
import { lookupPincodeApi } from '@/services/shipping.service';
import {
  fetchProductById,
  fetchProducts,
  fetchReviews,
} from '@/services/storefront.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { Product, Review } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ProductDetailsViewProps {
  productId: string;
}

const DEFAULT_VARIANTS = ['3000K Warm White', '3CCT Switchable', 'Brushed Brass'];

export function ProductDetailsView({ productId }: ProductDetailsViewProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = Boolean(user && accessToken);
  const addToCart = useStorefrontStore((s) => s.addToCart);
  const showToast = useStorefrontStore((s) => s.showToast);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(DEFAULT_VARIANTS[1]);
  const [selectedWattage, setSelectedWattage] = useState('');
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const storeSettings = useStorefrontStore((s) => s.storeSettings);

  // PIN Delivery Estimator
  const [pin, setPin] = useState('');
  const [pinStatus, setPinStatus] = useState<string | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  // Review Submission
  const [revAuthor, setRevAuthor] = useState(user?.name || '');
  const [revCity, setRevCity] = useState('');
  const [revRating, setRevRating] = useState('5');
  const [revQuote, setRevQuote] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);

  useEffect(() => {
    document.body.classList.add('has-mobile-buy-bar');
    return () => {
      document.body.classList.remove('has-mobile-buy-bar');
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setQty(1);
    setActiveImgIdx(0);
    setPinStatus(null);
    void Promise.all([
      fetchProductById(productId),
      fetchProducts(),
      fetchReviews().catch(() => []),
    ])
      .then(([item, all, revs]) => {
        setProduct(item);
        if (item.cctOptions && item.cctOptions.length > 0) {
          setSelectedVariant(item.cctOptions[0]);
        }
        if (item.wattageOptions && item.wattageOptions.length > 0) {
          setSelectedWattage(item.wattageOptions[0]);
        } else {
          setSelectedWattage('');
        }
        setReviews(revs.slice(0, 6));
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
    showToast(`Added ${qty} × "${product.name}" (${selectedVariant}) to cart`);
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

  const handlePinCheck = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length !== 6) {
      setPinStatus('Please enter a valid 6-digit PIN code.');
      return;
    }
    setCheckingPin(true);
    try {
      const info = await lookupPincodeApi(cleaned);
      if (info.found) {
        setPinStatus(
          `Delivery available to ${[info.city, info.state].filter(Boolean).join(', ')} (${cleaned}) — Est. 3–6 business days.`,
        );
      } else {
        setPinStatus(`Insured studio dispatch available to PIN ${cleaned} — Est. 4–7 business days.`);
      }
    } catch {
      setPinStatus(`Insured courier delivery supported for PIN ${cleaned}.`);
    } finally {
      setCheckingPin(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setRevSubmitting(true);
    try {
      const created = await submitProductReviewApi({
        productId: product.id,
        author: revAuthor.trim(),
        city: revCity.trim(),
        rating: Number(revRating),
        quote: revQuote.trim(),
        vehicle: product.vehicleType || 'Residential Project',
      });
      setReviews((prev) => [
        {
          id: created.id,
          author: created.author,
          city: created.city,
          rating: created.rating,
          quote: created.quote,
          vehicle: created.vehicle,
        },
        ...prev,
      ]);
      setRevQuote('');
      setRevCity('');
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit review');
    } finally {
      setRevSubmitting(false);
    }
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
    product.images && product.images.length > 0 ? product.images : [product.image];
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
    <>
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
            {/* Left Square Studio Gallery */}
            <div data-reveal="">
              <div
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  aspectRatio: '1 / 1',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={activeImage}
                  alt={product.name}
                  className="zoom-image"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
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
                            ? '2px solid var(--brand-blue)'
                            : '1px solid var(--border-color)',
                        background: 'var(--bg-secondary)',
                        cursor: 'pointer',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Specification & Purchase Column */}
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}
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
              </div>

              <h1
                style={{
                  fontSize: 'clamp(1.4rem, 2.5vw, 1.95rem)',
                  fontWeight: 500,
                  letterSpacing: '0.07em',
                  lineHeight: 1.25,
                }}
              >
                {product.name}
              </h1>

              <div
                style={{
                  paddingBottom: '1rem',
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
                      fontSize: '1.5rem',
                      fontWeight: 600,
                      color: anchorPrice
                        ? 'var(--brand-orange)'
                        : 'var(--brand-blue)',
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
                {savings > 0 && (
                  <p
                    style={{
                      fontSize: '0.76rem',
                      color: 'var(--brand-teal)',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      marginTop: '0.3rem',
                      fontWeight: 600,
                    }}
                  >
                    You save {formatCurrency(savings)} • Inclusive of all taxes
                  </p>
                )}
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

              {/* Color Temperature / Finish Selector */}
              <div>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.72rem',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    marginBottom: '0.5rem',
                  }}
                >
                  LED Colour / Finish: <strong style={{ color: 'var(--text-primary)' }}>{selectedVariant}</strong>
                </span>
                <div className="sl-variant-pills">
                  {(product.cctOptions && product.cctOptions.length > 0
                    ? product.cctOptions
                    : DEFAULT_VARIANTS
                  ).map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`sl-variant-pill${selectedVariant === v ? ' is-selected' : ''}`}
                      onClick={() => setSelectedVariant(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {product.wattageOptions && product.wattageOptions.length > 0 && (
                <div>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.72rem',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: 'var(--text-muted)',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Wattage / Size: <strong style={{ color: 'var(--text-primary)' }}>{selectedWattage}</strong>
                  </span>
                  <div className="sl-variant-pills">
                    {product.wattageOptions.map((w) => (
                      <button
                        key={w}
                        type="button"
                        className={`sl-variant-pill${selectedWattage === w ? ' is-selected' : ''}`}
                        onClick={() => setSelectedWattage(w)}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(product.madeToOrder || product.leadTimeText) && (
                <div
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-secondary)',
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <strong>Lead Time:</strong>{' '}
                  {product.leadTimeText ||
                    'Made to order. Our studio will confirm your dispatch schedule on order.'}
                </div>
              )}

              {/* Technical Spec Grid */}
              <div className="sl-spec-grid">
                <div className="sl-spec-cell">
                  <span className="sl-spec-label">SKU</span>
                  <span className="sl-spec-value">{product.sku || product.id.toUpperCase()}</span>
                </div>
                <div className="sl-spec-cell">
                  <span className="sl-spec-label">Brand / Collection</span>
                  <span className="sl-spec-value">{product.brand || 'Saturn Light'}</span>
                </div>
                <div className="sl-spec-cell">
                  <span className="sl-spec-label">Recommended Space</span>
                  <span className="sl-spec-value">{product.vehicleType || 'Living & Dining'}</span>
                </div>
                {product.bodyColor && (
                  <div className="sl-spec-cell">
                    <span className="sl-spec-label">Body Finish</span>
                    <span className="sl-spec-value">{product.bodyColor}</span>
                  </div>
                )}
                <div className="sl-spec-cell">
                  <span className="sl-spec-label">Specifications</span>
                  <span className="sl-spec-value">
                    {product.compatibleModels || 'CRI 95+ • 220–240V AC'}
                  </span>
                </div>
                {product.attributes &&
                  Object.entries(product.attributes).map(([k, v]) => (
                    <div className="sl-spec-cell" key={k}>
                      <span className="sl-spec-label">{k}</span>
                      <span className="sl-spec-value">{v}</span>
                    </div>
                  ))}
              </div>

              {product.specSheetUrl && (
                <div>
                  <a
                    href={product.specSheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="om-btn om-btn-outline om-btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                  >
                    <FileText size={14} /> Download Technical SpecSheet (PDF)
                  </a>
                </div>
              )}

              {storeSettings?.promoCode && (
                <div
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px dashed var(--brand-orange)',
                    fontSize: '0.84rem',
                  }}
                >
                  <strong>Special Offer:</strong> Use code{' '}
                  <code>{storeSettings.promoCode}</code> at checkout for instant savings.
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {storeSettings?.phone && (
                  <a
                    href={`tel:${storeSettings.phone.replace(/\s+/g, '')}`}
                    className="om-btn om-btn-outline om-btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <Phone size={13} /> Call Studio
                  </a>
                )}
                {storeSettings?.whatsapp && (
                  <a
                    href={`https://wa.me/${storeSettings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi, I have a question about ${product.name} (${product.sku || product.id})`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="om-btn om-btn-outline om-btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <MessageCircle size={13} /> WhatsApp Us
                  </a>
                )}
                <Link
                  to="/custom-lighting"
                  className="om-btn om-btn-outline om-btn-sm"
                >
                  Need Customization?
                </Link>
              </div>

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
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '0.75rem',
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

              {/* PIN Delivery Checker */}
              <form
                onSubmit={(e) => void handlePinCheck(e)}
                style={{
                  border: '1px solid var(--border-color)',
                  padding: '0.9rem 1rem',
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.72rem',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    marginBottom: '0.55rem',
                    fontWeight: 600,
                  }}
                >
                  <MapPin size={14} style={{ color: 'var(--brand-orange)' }} />
                  <span>Check Delivery Availability</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    onChange={(e) =>
                      setPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="Enter 6-digit PIN code"
                    className="om-input-control"
                    style={{
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-surface)',
                    }}
                  />
                  <GlobalButton
                    type="submit"
                    variant="secondary"
                    loading={checkingPin}
                  >
                    Check
                  </GlobalButton>
                </div>
                {pinStatus && (
                  <p
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--brand-teal)',
                      marginTop: '0.5rem',
                      fontWeight: 500,
                    }}
                  >
                    {pinStatus}
                  </p>
                )}
              </form>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '0.75rem',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid var(--border-color)',
                  fontSize: '0.76rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Truck size={15} strokeWidth={1.5} />
                  <span>Insured Shipping</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Award size={15} strokeWidth={1.5} />
                  <span>2-Year Warranty</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldCheck size={15} strokeWidth={1.5} />
                  <span>COD &amp; Razorpay</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Reviews & Submit Review */}
          <div
            style={{
              marginTop: '4rem',
              paddingTop: '3rem',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div className="section-header section-header--center">
              <span className="section-tag">Verified Feedback</span>
              <h2 className="section-title">
                Customer <strong>Reviews</strong>
              </h2>
            </div>

            <div className="about-grid" style={{ alignItems: 'start' }}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {reviews.slice(0, 3).map((r) => (
                  <GlobalCard key={r.id} variant="info" padding="md">
                    <div
                      style={{
                        color: 'var(--brand-orange)',
                        letterSpacing: '0.12em',
                        marginBottom: '0.35rem',
                      }}
                    >
                      {'★'.repeat(r.rating)}
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                      &ldquo;{r.quote}&rdquo;
                    </p>
                    <strong style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {r.author}
                    </strong>{' '}
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      • {r.city}
                    </span>
                  </GlobalCard>
                ))}
              </div>

              <GlobalCard variant="basic" padding="lg">
                <h3 style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>
                  Write a Review
                </h3>
                <form onSubmit={(e) => void handleReviewSubmit(e)} className="sl-auth-form">
                  <div className="form-row">
                    <GlobalInput
                      label="Your Name"
                      required
                      value={revAuthor}
                      onChange={(e) => setRevAuthor(e.target.value)}
                    />
                    <GlobalInput
                      label="City"
                      required
                      placeholder="e.g., Ahmedabad"
                      value={revCity}
                      onChange={(e) => setRevCity(e.target.value)}
                    />
                  </div>
                  <GlobalSelect
                    label="Rating"
                    value={revRating}
                    onChange={(e) => setRevRating(e.target.value)}
                    options={[
                      { value: '5', label: '★★★★★ — 5 Stars' },
                      { value: '4', label: '★★★★☆ — 4 Stars' },
                      { value: '3', label: '★★★☆☆ — 3 Stars' },
                    ]}
                  />
                  <GlobalTextarea
                    label="Your Review"
                    required
                    rows={3}
                    placeholder="Share your experience with brightness, finish, and packaging..."
                    value={revQuote}
                    onChange={(e) => setRevQuote(e.target.value)}
                  />
                  <GlobalButton
                    type="submit"
                    variant="primary"
                    loading={revSubmitting}
                  >
                    Publish Review
                  </GlobalButton>
                </form>
              </GlobalCard>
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
              <div className="section-header section-header--center">
                <span className="section-tag">Pair With Your Space</span>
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

      {/* Sticky Mobile Buy Bar (shown ≤ 820px) */}
      <div className="sl-mobile-buy-bar">
        <div className="sl-mobile-buy-bar__price">
          <strong>{formatCurrency(finalPrice)}</strong>
          {anchorPrice && <span>{formatCurrency(anchorPrice)}</span>}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flex: 1, justifyContent: 'flex-end' }}>
          <GlobalButton
            variant="outline"
            size="sm"
            disabled={!inStock}
            onClick={handleAdd}
          >
            Add
          </GlobalButton>
          <GlobalButton
            variant="primary"
            size="sm"
            disabled={!inStock}
            onClick={() => void handleBuyNow()}
          >
            Buy Now
          </GlobalButton>
        </div>
      </div>
    </>
  );
}
