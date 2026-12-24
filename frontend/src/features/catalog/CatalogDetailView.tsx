import { Link } from '@tanstack/react-router';
import { ArrowLeft, Compass, Layers, Mail, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  Skeleton,
} from '@/components/ui';
import { fetchPublicMastersApi } from '@/services/admin.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { MasterRecordItem } from '@/types';

interface CatalogDetailViewProps {
  catalogId: string;
}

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

export function CatalogDetailView({ catalogId }: CatalogDetailViewProps) {
  const siteMasters = useStorefrontStore((s) => s.siteMasters);
  const [catalog, setCatalog] = useState<MasterRecordItem | null>(() => {
    const cached = siteMasters?.catalogs || [];
    return (
      cached.find(
        (c) =>
          c.id === catalogId ||
          (c.code || '').toLowerCase() === catalogId.toLowerCase(),
      ) || null
    );
  });
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [loading, setLoading] = useState(!catalog);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setActiveImgIdx(0);
    setLoading(true);
    setError(null);
    fetchPublicMastersApi()
      .then((m) => {
        const list = m.catalogs || [];
        const found =
          list.find(
            (c) =>
              c.id === catalogId ||
              (c.code || '').toLowerCase() === catalogId.toLowerCase(),
          ) || null;
        setCatalog(found);
        if (!found) {
          setError('Catalog not found or currently inactive.');
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load catalog');
      })
      .finally(() => setLoading(false));
  }, [catalogId]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <Skeleton height="360px" />
        </div>
      </section>
    );
  }

  if (error || !catalog) {
    return (
      <section className="section">
        <div className="container">
          <GlobalAlert tone="danger" title="Catalog Unavailable">
            {error || 'Catalog not found'}
          </GlobalAlert>
          <div style={{ marginTop: '1rem' }}>
            <Link to="/catalog">
              <GlobalButton variant="outline">
                <ArrowLeft size={16} /> Back to Catalogs
              </GlobalButton>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const images = readCatalogImages(catalog);
  const activeImage = images[activeImgIdx] || images[0] || '';
  const category = readString(catalog.data, 'category');
  const productsName =
    readString(catalog.data, 'productsName') ||
    readString(catalog.data, 'brand');
  const vehicleType = readString(catalog.data, 'vehicleType');
  const compatibleModels = readString(catalog.data, 'compatibleModels');

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Catalog', href: '/catalog' },
            { label: catalog.title },
          ]}
        />

        <div style={{ marginTop: '0.65rem' }}>
          <Link to="/catalog">
            <GlobalButton variant="outline" size="sm">
              <ArrowLeft size={15} /> Back to All Catalogs
            </GlobalButton>
          </Link>
        </div>

        <div
          className="about-grid"
          style={{ marginTop: '0.9rem', alignItems: 'start' }}
        >
          <GlobalCard variant="basic" padding="md">
            {activeImage ? (
              <img
                src={activeImage}
                alt={catalog.title}
                style={{
                  width: '100%',
                  maxHeight: '360px',
                  objectFit: 'contain',
                  borderRadius: 'var(--radius-md)',
                }}
              />
            ) : (
              <div
                style={{
                  height: 280,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                No catalog images uploaded
              </div>
            )}

            {images.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  gap: '0.6rem',
                  marginTop: '0.85rem',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                }}
              >
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    style={{
                      padding: 0,
                      borderRadius: 0,
                      border:
                        idx === activeImgIdx
                          ? '1.5px solid var(--text-primary)'
                          : '1px solid var(--border-color)',
                      background: 'var(--bg-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`${catalog.title} ${idx + 1}`}
                      style={{
                        width: 64,
                        height: 64,
                        objectFit: 'cover',
                        borderRadius: 0,
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </GlobalCard>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {category && <GlobalBadge tone="accent">{category}</GlobalBadge>}
              {vehicleType && <GlobalBadge tone="info">{vehicleType}</GlobalBadge>}
            </div>

            <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', lineHeight: 1.15 }}>
              {catalog.title}
            </h1>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                gap: '0.75rem',
                padding: '0.9rem 1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                fontSize: '0.88rem',
              }}
            >
              {productsName && (
                <div>
                  <span
                    style={{
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.76rem',
                    }}
                  >
                    <Tag size={12} /> Products Name
                  </span>
                  <strong>{productsName}</strong>
                </div>
              )}
              {category && (
                <div>
                  <span
                    style={{
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.76rem',
                    }}
                  >
                    <Layers size={12} /> Category
                  </span>
                  <strong>{category}</strong>
                </div>
              )}
              {vehicleType && (
                <div>
                  <span
                    style={{
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.76rem',
                    }}
                  >
                    <Compass size={12} /> Space / Application
                  </span>
                  <strong>{vehicleType}</strong>
                </div>
              )}
              {compatibleModels && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <span
                    style={{
                      color: 'var(--text-muted)',
                      display: 'block',
                      fontSize: '0.76rem',
                    }}
                  >
                    Recommended Spaces &amp; Specifications
                  </span>
                  <strong>{compatibleModels}</strong>
                </div>
              )}
            </div>

            {catalog.description && (
              <div>
                <h3 style={{ fontSize: '0.98rem', marginBottom: '0.35rem' }}>
                  Catalog Overview
                </h3>
                <p
                  style={{
                    color: 'var(--text-secondary)',
                    lineHeight: 1.7,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {catalog.description}
                </p>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginTop: '0.25rem',
              }}
            >
              <Link to="/contact">
                <GlobalButton variant="primary" size="lg" leftIcon={<Mail size={17} />}>
                  Inquire About This Catalog
                </GlobalButton>
              </Link>
              <Link to="/products">
                <GlobalButton variant="outline" size="lg">
                  Browse All Products
                </GlobalButton>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
