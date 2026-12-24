import { CheckCircle2, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ActionMenu,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalCheckbox,
  GlobalConfirmModal,
  GlobalInput,
  GlobalModal,
  GlobalPageHeader,
  GlobalSelect,
  GlobalTable,
  type TableColumn,
} from '@/components/ui';
import {
  createAdminMasterApi,
  deleteAdminMasterApi,
  fetchAdminMastersApi,
  updateAdminMasterApi,
} from '@/services/admin.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { MasterRecordItem, MasterType } from '@/types';

export interface MasterConfig {
  type: MasterType;
  heading: string;
  description: string;
  itemLabel: string;
  titleLabel: string;
}

export const MASTER_CONFIGS: Record<MasterType, MasterConfig> = {
  categories: {
    type: 'categories',
    heading: 'Category Master',
    description: 'Manage product categories shown on the storefront.',
    itemLabel: 'Category',
    titleLabel: 'Category Name',
  },
  catalogs: {
    type: 'catalogs',
    heading: 'Catalog Master',
    description: 'Manage product catalogs.',
    itemLabel: 'Catalog',
    titleLabel: 'Catalog Name',
  },
  'vehicle-types': {
    type: 'vehicle-types',
    heading: 'Space Type Master',
    description: 'Manage room & architectural space types used in luminaires and catalogues.',
    itemLabel: 'Space Type',
    titleLabel: 'Space Type Name',
  },
  'shipping-charges': {
    type: 'shipping-charges',
    heading: 'Shipment Charges',
    description: 'Configure shipping charges for Gujarat and Out of State.',
    itemLabel: 'Charge',
    titleLabel: 'Charge Name',
  },
};

export function GenericMasterManager({ type }: { type: MasterType }) {
  const config = MASTER_CONFIGS[type];
  const showToast = useStorefrontStore((s) => s.showToast);

  const [items, setItems] = useState<MasterRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [viewing, setViewing] = useState<MasterRecordItem | null>(null);
  const [editing, setEditing] = useState<MasterRecordItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<MasterRecordItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAdminMastersApi(type, {
        q: search.trim() || undefined,
        status: statusFilter,
      });
      setItems(list);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : `Failed to load ${config.heading}`,
      );
    } finally {
      setLoading(false);
    }
  }, [type, search, statusFilter, showToast, config.heading]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (item: MasterRecordItem) => {
    setEditing(item);
    setTitle(item.title || '');
    setIsActive(item.isActive !== false);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast(`${config.titleLabel} is required`);
      return;
    }
    setSaving(true);
    try {
      const payload: Partial<MasterRecordItem> = {
        title: title.trim(),
        isActive,
      };

      if (editing) {
        await updateAdminMasterApi(type, editing.id, payload);
        showToast(`${config.itemLabel} updated`);
      } else {
        await createAdminMasterApi(type, payload);
        showToast(`${config.itemLabel} created`);
      }
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save record');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: MasterRecordItem) => {
    try {
      await updateAdminMasterApi(type, item.id, { isActive: !item.isActive });
      showToast(
        `${item.title} marked as ${!item.isActive ? 'Active' : 'Inactive'}`,
      );
      await loadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminMasterApi(type, deleteTarget.id);
      showToast(`${deleteTarget.title} deleted`);
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<MasterRecordItem>[] = [
    {
      key: 'title',
      header: config.titleLabel,
      sortable: true,
      render: (r) => <strong>{r.title}</strong>,
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => (
        <button
          type="button"
          onClick={() => handleToggleActive(r)}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
          }}
          title="Click to toggle status"
        >
          <GlobalBadge tone={r.isActive ? 'success' : 'danger'}>
            {r.isActive ? 'Active' : 'Disabled'}
          </GlobalBadge>
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <ActionMenu
          items={[
            ...(type !== 'catalogs'
              ? [
                  {
                    label: 'View',
                    icon: <Eye size={14} />,
                    onClick: () => setViewing(r),
                  },
                ]
              : []),
            {
              label: 'Edit',
              icon: <Pencil size={14} />,
              onClick: () => openEdit(r),
            },
            {
              label: r.isActive ? 'Disable' : 'Activate',
              icon: <CheckCircle2 size={14} />,
              onClick: () => void handleToggleActive(r),
            },
            {
              label: 'Delete',
              icon: <Trash2 size={14} />,
              tone: 'danger' as const,
              onClick: () => setDeleteTarget(r),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <GlobalPageHeader
        title={config.heading}
        subtitle={config.description}
        actions={
          <GlobalButton variant="primary" size="sm" onClick={openCreate}>
            <Plus size={15} /> Add {config.itemLabel}
          </GlobalButton>
        }
      />

      <GlobalCard variant="basic" padding="md">
        <div className="toolbar-grid" style={{ marginBottom: '1rem' }}>
          <div className="toolbar-field">
            <GlobalInput
              label={`Search ${config.heading}`}
              placeholder={`Search by ${config.titleLabel.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ minWidth: '170px' }}>
            <GlobalSelect
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
          </div>
        </div>

        <GlobalTable
          columns={columns}
          data={items}
          searchable={false}
          loading={loading}
          emptyMessage={`No ${config.itemLabel.toLowerCase()} records found.`}
        />
      </GlobalCard>

      {type !== 'catalogs' && (
        <GlobalModal
          open={Boolean(viewing)}
          onClose={() => setViewing(null)}
          title={viewing ? viewing.title : `View ${config.itemLabel}`}
          subtitle={config.heading}
          size="sm"
          footer={
            viewing && (
              <>
                <GlobalButton variant="outline" onClick={() => setViewing(null)}>
                  Close
                </GlobalButton>
                <GlobalButton
                  variant="primary"
                  onClick={() => {
                    const target = viewing;
                    setViewing(null);
                    openEdit(target);
                  }}
                >
                  <Pencil size={14} /> Edit {config.itemLabel}
                </GlobalButton>
              </>
            )
          }
        >
          {viewing && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {config.titleLabel}
                </div>
                <strong style={{ fontSize: '1.05rem' }}>{viewing.title}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                  Status
                </div>
                <GlobalBadge tone={viewing.isActive ? 'success' : 'danger'}>
                  {viewing.isActive ? 'Active' : 'Inactive'}
                </GlobalBadge>
              </div>
            </div>
          )}
        </GlobalModal>
      )}

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${config.itemLabel}` : `Add ${config.itemLabel}`}
        size="sm"
      >
        <form onSubmit={handleSave} className="auth-form">
          <GlobalInput
            label={config.titleLabel}
            required
            placeholder={`Enter ${config.titleLabel.toLowerCase()}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <GlobalCheckbox
            label="Active"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />

          <GlobalButton type="submit" variant="primary" loading={saving} fullWidth>
            {editing ? `Update ${config.itemLabel}` : `Create ${config.itemLabel}`}
          </GlobalButton>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete ${config.itemLabel}`}
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </>
  );
}
