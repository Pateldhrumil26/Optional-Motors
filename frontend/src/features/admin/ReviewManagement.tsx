import { CheckCircle2, EyeOff, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalConfirmModal,
  GlobalPageHeader,
  GlobalTable,
} from '@/components/ui';
import {
  deleteAdminReviewApi,
  fetchAdminReviewsApi,
  updateAdminReviewApi,
  type AdminReviewItem,
} from '@/services/cms.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function ReviewManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [items, setItems] = useState<AdminReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<AdminReviewItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminReviewsApi());
    } catch {
      showToast('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <GlobalPageHeader
        title="Reviews Moderation"
        subtitle="Approve, verify, hide, or delete customer reviews across Saturn Light product pages and homepage."
      />

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          loading={loading}
          data={items}
          columns={[
            {
              key: 'author',
              header: 'Reviewer',
              render: (r) => (
                <div>
                  <strong>{r.author}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {r.vehicle} • {r.city}
                  </div>
                </div>
              ),
            },
            {
              key: 'rating',
              header: 'Rating',
              render: (r) => (
                <span style={{ color: 'var(--brand-orange)' }}>
                  {'★'.repeat(r.rating)}
                </span>
              ),
            },
            {
              key: 'quote',
              header: 'Review',
              render: (r) => (
                <span style={{ fontSize: '0.84rem', maxWidth: 320, display: 'block' }}>
                  {r.quote}
                </span>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <GlobalBadge
                  tone={r.status === 'approved' ? 'success' : 'warning'}
                >
                  {r.status || 'approved'}
                </GlobalBadge>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <GlobalButton
                    variant="outline"
                    size="sm"
                    iconOnly
                    title="Approve & Verify"
                    onClick={() =>
                      void updateAdminReviewApi(r.id, {
                        status: 'approved',
                        verified: true,
                      }).then(() => {
                        showToast('Review approved');
                        return load();
                      })
                    }
                  >
                    <CheckCircle2 size={14} />
                  </GlobalButton>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    iconOnly
                    title="Hide Review"
                    onClick={() =>
                      void updateAdminReviewApi(r.id, { status: 'hidden' }).then(
                        () => {
                          showToast('Review hidden');
                          return load();
                        },
                      )
                    }
                  >
                    <EyeOff size={14} />
                  </GlobalButton>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    iconOnly
                    title="Delete Review"
                    onClick={() => setDeleteTarget(r)}
                  >
                    <Trash2 size={14} />
                  </GlobalButton>
                </div>
              ),
            },
          ]}
        />
      </GlobalCard>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Review?"
        description={`Delete review by ${deleteTarget?.author}?`}
        confirmLabel="Delete"
        variant="danger"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void deleteAdminReviewApi(deleteTarget.id)
            .then(() => {
              showToast('Review deleted');
              setDeleteTarget(null);
              return load();
            })
            .catch(() => showToast('Delete failed'));
        }}
      />
    </>
  );
}
