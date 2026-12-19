import { Link } from '@tanstack/react-router';
import { ArrowRight, BookOpen, Images } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  EmptyState,
  GlobalAlert,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  GlobalPagination,
  Skeleton,
} from '@/components/ui';
import { fetchPublicMastersApi } from '@/services/admin.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { MasterRecordItem } from '@/types';

const CATALOGS_PER_PAGE = 5;

function readString(data: Record<string, unknown> | undefined, key: string): string {
  const val = data?.[key];
  return typeof val === 'string' ? val : '';
}

function readCatalogImages(cat: MasterRecordItem): string[] {
  const raw = cat.data?.images;
  const fromData = Array.isArray(raw)
    ? raw.filter((img): img is string => typeof img === 'string' && Boolean(img.trim()))
    : [];
  if (fromData.length > 0) return fromData;
  return cat.image ? [cat.image] : [];
}

export function CatalogPageView() {
  const siteMasters = useStorefrontStore((s) => s.siteMasters);
  const [catalogs, setCatalogs] = useState<MasterRecordItem[]>(
    () => siteMasters?.catalogs || [],
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchPublicMastersApi()
      .then((m) => setCatalogs(m.catalogs || []))
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load catalogs');
      })
      .finally(() => setLoading(false));
  }, []);

  const totalPages = Math.max(1, Math.ceil(catalogs.length / CATALOGS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleCatalogs = catalogs.slice(
    (safePage - 1) * CATALOGS_PER_PAGE,
    safePage * CATALOGS_PER_PAGE,
  );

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
          </div>

          <Link to="/products">
            <GlobalButton variant="outline" rightIcon={<ArrowRight size={16} />}>
              Browse All Products
            </GlobalButton>
          </Link>
        </div>

        {error && (
          <div style={{ margin: '1rem 0' }}>
            <GlobalAlert tone="danger">{error}</GlobalAlert>
          </div>
        )}

        {loading ? (
          <div className="product-grid" style={{ marginTop: '1.25rem' }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height="340px" />
            ))}
          </div>
        ) : catalogs.length === 0 ? (
          <EmptyState message="No catalogs available yet." />
        ) : (
          <>
            <div className="product-grid">
              {visibleCatalogs.map((cat) => {
                const category = readString(cat.data, 'category');
                const productsName =
                  readString(cat.data, 'productsName') ||
                  readString(cat.data, 'brand');
                const vehicleType = readString(cat.data, 'vehicleType');
                const compatibleModels = readString(
                  cat.data,
                  'compatibleModels',
                );
                const images = readCatalogImages(cat);
                const coverImage = images[0] || '/images/products/om-101.jpg';

                return (
                  <GlobalCard
                    key={cat.id}
                    variant="product"
                    padding="none"
                    hoverable
                    className="product-card"
                  >
                    <Link
                      to="/catalog/$catalogId"
                      params={{ catalogId: cat.id }}
                      className="product-media"
                      style={{ display: 'block' }}
                    >
                      <img src={coverImage} alt={cat.title} loading="lazy" />
                      {(category || vehicleType) && (
                        <span className="product-category-pill">
                          {category || vehicleType}
                        </span>
                      )}
                      {images.length > 1 && (
                        <span
                          className="product-category-pill"
                          style={{
                            left: 'auto',
                            right: 'var(--space-3)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          <Images size={11} /> {images.length}
                        </span>
                      )}
                    </Link>

                    <div className="product-body">
                      <Link
                        to="/catalog/$catalogId"
                        params={{ catalogId: cat.id }}
                        style={{ textDecoration: 'none', color: 'inherit' }}
                      >
                        <h3 className="product-title">{cat.title}</h3>
                      </Link>

                      <p className="product-desc">
                        {cat.description || productsName || compatibleModels}
                      </p>

                      {(productsName || compatibleModels) && (
                        <div
                          style={{
                            fontSize: '0.76rem',
                            color: 'var(--text-muted)',
                            marginBottom: 'var(--space-4)',
                          }}
                        >
                          {productsName && (
                            <div
                              style={{
                                color: 'var(--accent)',
                                fontWeight: 600,
                                marginBottom: compatibleModels ? '0.15rem' : 0,
                              }}
                            >
                              {productsName}
                            </div>
                          )}
                          {compatibleModels && (
                            <div>Fits: {compatibleModels}</div>
                          )}
                        </div>
                      )}

                      <Link
                        to="/catalog/$catalogId"
                        params={{ catalogId: cat.id }}
                        style={{ textDecoration: 'none' }}
                      >
                        <GlobalButton
                          variant="primary"
                          size="sm"
                          fullWidth
                          leftIcon={<BookOpen size={15} />}
                        >
                          View Catalog
                        </GlobalButton>
                      </Link>
                    </div>
                  </GlobalCard>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div
                style={{
                  marginTop: '2rem',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <GlobalPagination
                  page={safePage}
                  totalPages={totalPages}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
