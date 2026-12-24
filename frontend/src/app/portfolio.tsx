import { createRoute, Link } from '@tanstack/react-router';
import { MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { rootRoute } from '@/app/__root';
import {
  EmptyState,
  GlobalBadge,
  GlobalBreadcrumbs,
  GlobalButton,
  GlobalCard,
  GlobalTabs,
  Skeleton,
} from '@/components/ui';
import { fetchProjectsApi, type ProjectItem } from '@/services/cms.service';

const SECTOR_TABS = [
  { id: 'All', label: 'All Projects' },
  { id: 'Hospitality', label: 'Hospitality' },
  { id: 'Commercial', label: 'Commercial' },
  { id: 'Residential', label: 'Residential' },
];

function PortfolioPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [sector, setSector] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void fetchProjectsApi(sector)
      .then(setProjects)
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [sector]);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Portfolio' }]}
        />

        <div
          className="section-header section-header--center"
          style={{ marginTop: '1.25rem', marginBottom: '2rem' }}
        >
          <span className="section-tag">Projects &amp; Installations</span>
          <h1 className="section-title">
            Lighting <strong>Portfolio</strong>
          </h1>
        </div>

        <GlobalTabs
          tabs={SECTOR_TABS}
          activeId={sector}
          onChange={setSector}
        />

        {loading ? (
          <div className="product-grid" style={{ marginTop: '1.5rem' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} height="360px" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState message="No portfolio projects published in this sector yet." />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.35rem',
              marginTop: '1.5rem',
            }}
          >
            {projects.map((p) => (
              <GlobalCard key={p.id} variant="basic" padding="none" hoverable>
                <div style={{ aspectRatio: '16/10', overflow: 'hidden' }}>
                  <img
                    src={p.image}
                    alt={p.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    loading="lazy"
                  />
                </div>
                <div style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '0.5rem' }}>
                    <GlobalBadge tone="accent">{p.sector}</GlobalBadge>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={12} /> {p.location}
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                    {p.title}
                  </h2>
                  {p.client && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.45rem' }}>
                      Client: {p.client}
                    </p>
                  )}
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {p.description}
                  </p>
                </div>
              </GlobalCard>
            ))}
          </div>
        )}

        <div className="section-cta-center" style={{ marginTop: '2.5rem' }}>
          <Link to="/custom-lighting">
            <GlobalButton variant="primary">Request Project Consultation</GlobalButton>
          </Link>
        </div>
      </div>
    </section>
  );
}

export const portfolioRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/portfolio',
  component: PortfolioPage,
});
