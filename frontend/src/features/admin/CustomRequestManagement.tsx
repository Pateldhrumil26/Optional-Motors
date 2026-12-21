import { Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalConfirmModal,
  GlobalPageHeader,
  GlobalSelect,
  GlobalTable,
} from '@/components/ui';
import {
  deleteAdminCustomRequestApi,
  fetchAdminCustomRequestsApi,
  updateAdminCustomRequestApi,
  type CustomRequestItem,
} from '@/services/cms.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const STATUS_OPTS = [
  { value: 'New', label: 'New' },
  { value: 'In Review', label: 'In Review' },
  { value: 'Quoted', label: 'Quoted' },
  { value: 'Completed', label: 'Completed' },
];

export function CustomRequestManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [items, setItems] = useState<CustomRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<CustomRequestItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminCustomRequestsApi());
    } catch {
      showToast('Failed to load custom lighting requests');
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
        title="Custom Lighting Requests"
        subtitle="Track bespoke chandelier, hospitality, and architectural lighting inquiries submitted on /custom-lighting."
      />

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          loading={loading}
          data={items}
          emptyMessage="No custom lighting requests submitted yet."
          columns={[
            {
              key: 'client',
              header: 'Client',
              render: (r) => (
                <div>
                  <strong>{r.name}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {r.phone} • {r.email}
                  </div>
                </div>
              ),
            },
            {
              key: 'projectType',
              header: 'Project',
              render: (r) => (
                <div>
                  <GlobalBadge tone="info">{r.projectType}</GlobalBadge>
                  {r.dimensions && (
                    <div style={{ fontSize: '0.74rem', marginTop: 4 }}>
                      {r.dimensions}
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'details',
              header: 'Requirement',
              render: (r) => (
                <div style={{ fontSize: '0.82rem', maxWidth: 280 }}>
                  {r.budget && <strong>Budget: {r.budget} • </strong>}
                  {r.message}
                </div>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <div style={{ minWidth: 130 }}>
                  <GlobalSelect
                    value={r.status}
                    options={STATUS_OPTS}
                    onChange={(e) =>
                      void updateAdminCustomRequestApi(r.id, {
                        status: e.target.value as CustomRequestItem['status'],
                      }).then(() => {
                        showToast('Request status updated');
                        return load();
                      })
                    }
                  />
                </div>
              ),
            },
            {
              key: 'actions',
              header: 'Delete',
              render: (r) => (
                <GlobalButton
                  variant="ghost"
                  size="sm"
                  iconOnly
                  onClick={() => setDeleteTarget(r)}
                >
                  <Trash2 size={14} />
                </GlobalButton>
              ),
            },
          ]}
        />
      </GlobalCard>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Request?"
        description={`Remove custom request from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        variant="danger"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void deleteAdminCustomRequestApi(deleteTarget.id)
            .then(() => {
              showToast('Request deleted');
              setDeleteTarget(null);
              return load();
            })
            .catch(() => showToast('Delete failed'));
        }}
      />
    </>
  );
}
