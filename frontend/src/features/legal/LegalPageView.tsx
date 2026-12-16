import DOMPurify from 'dompurify';
import { useEffect, useState } from 'react';
import {
  GlobalAlert,
  GlobalBreadcrumbs,
  GlobalCard,
  PageSkeleton,
} from '@/components/ui';
import {
  fetchPublicLegalPagesApi,
  type LegalPageItem,
} from '@/services/legal.service';

interface LegalPageViewProps {
  slug?: string;
}

export function LegalPageView({ slug }: LegalPageViewProps) {
  const [policies, setPolicies] = useState<LegalPageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    void fetchPublicLegalPagesApi()
      .then((list) => {
        setPolicies(list);
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load Terms & Conditions.',
        );
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (loading || policies.length === 0) return;
    if (slug && slug !== 'terms-and-conditions') {
      const target = document.getElementById(`policy-${slug}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug, loading, policies]);

  return (
    <section className="section">
      <div className="container">
        <GlobalBreadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Terms & Conditions' },
          ]}
        />

        <div style={{ marginTop: '0.75rem', marginBottom: '1.5rem' }}>
          <h1 className="section-title">Terms &amp; Conditions</h1>
        </div>

        {loading ? (
          <PageSkeleton variant="card" />
        ) : error ? (
          <GlobalAlert tone="warning" title="Unavailable">
            {error}
          </GlobalAlert>
        ) : policies.length === 0 ? (
          <GlobalAlert tone="info" title="No Terms & Conditions">
            No terms or conditions have been published yet.
          </GlobalAlert>
        ) : (
          <GlobalCard variant="basic" padding="lg">
            <h2
              style={{
                fontSize: 'clamp(1.25rem, 2vw, 1.55rem)',
                marginBottom: '1.15rem',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid var(--border-color)',
              }}
            >
              Terms &amp; Conditions
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
              {policies.map((policy, idx) => {
                const escapedTitle = policy.title.replace(
                  /[.*+?^${}()|[\]\\]/g,
                  '\\$&',
                );
                const dedupedContent = (policy.content || '').replace(
                  new RegExp(
                    `^\\s*<h[1-6][^>]*>\\s*${escapedTitle.replace(/&/g, '(?:&|&amp;)')}\\s*<\\/h[1-6]>\\s*`,
                    'i',
                  ),
                  '',
                );
                return (
                  <div key={policy.id} id={`policy-${policy.slug}`}>
                    <h3
                      style={{
                        fontSize: '1.08rem',
                        fontWeight: 800,
                        color: 'var(--text-primary)',
                        marginBottom: '0.45rem',
                      }}
                    >
                      {idx + 1}. {policy.title}
                    </h3>
                    <div
                      className="om-legal-prose"
                      style={{ color: 'var(--text-muted)', whiteSpace: 'pre-line' }}
                      dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(dedupedContent),
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </GlobalCard>
        )}
      </div>
    </section>
  );
}
