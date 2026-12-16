import { Link } from '@tanstack/react-router';
import { ArrowRight, BookOpen, Layers, Package } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import {
  EmptyState,
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  Skeleton,
} from '@/components/ui';
import { fetchPublicMastersApi } from '@/services/admin.service';
import { fetchProducts } from '@/services/storefront.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { MasterRecordItem, Product } from '@/types';

function readString(data: Record<string, unknown> | undefined, key: string): string {
  const val = data?.[key];
  return typeof val === 'string' ? val : '';
}

function readProductIds(data: Record<string, unknown> | undefined): string[] {
  const val = data?.productIds;
  return Array.isArray(val)
    ? val.filter((item): item is string => typeof item === 'string')
    : [];
}

interface CatalogPageViewProps {
  initialCode?: string;
}

export function CatalogPageView({ initialCode }: CatalogPageViewProps) {
  const siteMasters = useStorefrontStore((s) => s.siteMasters);
  const [catalogs, setCatalogs] = useState<MasterRecordItem[]>(
    () => siteMasters?.catalogs || [],
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      siteMasters?.catalogs?.length
        ? Promise.resolve(siteMasters.catalogs)
        : fetchPublicMastersApi().then((m) => m.catalogs || []),
      fetchProducts(),
    ])
      .then(([catList, prodList]) => {
        setCatalogs(catList);
        setProducts(prodList);
        if (catList.length > 0) {
          const matched = initialCode
            ? catList.find(
                (c) =>
                  (c.code || '').toLowerCase() === initialCode.toLowerCase(),
              )
            : undefined;
          setSelectedId((matched || catList[0]).id);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load catalogs');
      })
      .finally(() => setLoading(false));
  }, [initialCode, siteMasters?.catalogs?.length]);

  const activeCatalog = useMemo(
    () => catalogs.find((c) => c.id === selectedId) || catalogs[0] || null,
    [catalogs, selectedId],
  );

  const catalogProducts = useMemo(() => {
    if (!activeCatalog) return [];
    const ids = new Set(readProductIds(activeCatalog.data));
    if (ids.size === 0) return [];
    return products.filter((p) => ids.has(p.id));
  }, [activeCatalog, products]);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Catalog' }]}
        />

        <div
          className="section-header catalog-header"
          style={{ marginTop: '0.75rem' }}
        >
          <div>
            <span className="section-tag">Curated Collections</span>
            <h1 className="section-title">Automotive Catalogs</h1>
            <p className="section-subtitle">
              Select a catalog below to browse its curated accessories ({catalogs.length}{' '}
              {catalogs.length === 1 ? 'catalog' : 'catalogs'}, {products.length} total
              products).
            </p>
          </div>

          <Link to="/products">
            <GlobalButton variant="outline" rightIcon={<ArrowRight size={16} />}>
              View All {products.length || ''} Products
            </GlobalButton>
          </Link>
        </div>

        {error && (
          <div style={{ margin: '1rem 0' }}>
            <GlobalAlert tone="danger">{error}</GlobalAlert>
          </div>
        )}

        {loading ? (
          <div className="catalog-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '1.25rem' }}>
            <Skeleton height="240px" />
            <Skeleton height="240px" />
          </div>
        ) : catalogs.length === 0 ? (
          <EmptyState message="No catalogs available yet." />
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
                gap: '1.25rem',
                marginBottom: '2.25rem',
              }}
            >
              {catalogs.map((cat) => {
                const isSelected = activeCatalog?.id === cat.id;
                const category = readString(cat.data, 'category');
                const vehicleType = readString(cat.data, 'vehicleType');
                const compatibleModels = readString(cat.data, 'compatibleModels');
                const assignedCount = readProductIds(cat.data).length;

                return (
                  <GlobalCard
                    key={cat.id}
                    variant="product"
                    padding="none"
                    hoverable
                    className="catalog-showcase-card"
                    style={{
                      cursor: 'pointer',
                      border: isSelected
                        ? '2px solid var(--accent)'
                        : '1px solid var(--border-color)',
                      transition: 'border-color 0.18s ease, transform 0.18s ease',
                    }}
                    onClick={() => setSelectedId(cat.id)}
                  >
                    <div
                      className={`catalog-showcase-inner${cat.image ? '' : ' catalog-showcase-inner--no-img'}`}
                    >
                      {cat.image && (
                        <div
                          style={{
                            width: '100%',
                            height: '120px',
                            borderRadius: 'var(--radius-sm)',
                            overflow: 'hidden',
                            backgroundColor: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                          }}
                        >
                          <img
                            src={cat.image}
                            alt={cat.title}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        </div>
                      )}

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flexWrap: 'wrap',
                            marginBottom: '0.4rem',
                          }}
                        >
                          {cat.code && (
                            <GlobalBadge tone={isSelected ? 'accent' : 'info'}>
                              {cat.code}
                            </GlobalBadge>
                          )}
                          {category && (
                            <GlobalBadge tone="info">{category}</GlobalBadge>
                          )}
                          {vehicleType && (
                            <GlobalBadge tone="info">{vehicleType}</GlobalBadge>
                          )}
                        </div>

                        <h2
                          style={{
                            fontSize: '1.15rem',
                            fontWeight: 700,
                            marginBottom: '0.35rem',
                          }}
                        >
                          {cat.title}
                        </h2>

                        {cat.description && (
                          <p
                            style={{
                              fontSize: '0.86rem',
                              color: 'var(--text-secondary)',
                              lineHeight: 1.5,
                              marginBottom: '0.55rem',
                            }}
                          >
                            {cat.description}
                          </p>
                        )}

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            flexWrap: 'wrap',
                            fontSize: '0.8rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              fontWeight: 600,
                              color: isSelected
                                ? 'var(--accent)'
                                : 'var(--text-primary)',
                            }}
                          >
                            <Package size={14} /> {assignedCount}{' '}
                            {assignedCount === 1 ? 'Product' : 'Products'}
                          </span>
                          {compatibleModels && (
                            <span>Fits: {compatibleModels}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </GlobalCard>
                );
              })}
            </div>

            {activeCatalog && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    marginBottom: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <BookOpen size={20} style={{ color: 'var(--accent)' }} />
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                      {activeCatalog.title} — Products ({catalogProducts.length})
                    </h2>
                  </div>
                  <Link to="/products">
                    <GlobalButton
                      variant="secondary"
                      size="sm"
                      leftIcon={<Layers size={15} />}
                    >
                      Browse All Products
                    </GlobalButton>
                  </Link>
                </div>

                {catalogProducts.length > 0 ? (
                  <div className="product-grid">
                    {catalogProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                ) : (
                  <EmptyState message="No products assigned to this catalog yet." />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
