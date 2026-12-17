import { CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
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
import type { MasterRecordItem } from '@/types';
import { formatCurrency } from '@/utils/format';

type ShippingZone = 'gujarat' | 'out_of_state';

export function ShippingChargeMaster() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const loadSiteMasters = useStorefrontStore((s) => s.loadSiteMasters);

  const [records, setRecords] = useState<MasterRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MasterRecordItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MasterRecordItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState('');
  const [zone, setZone] = useState<ShippingZone>('gujarat');
  const [charge, setCharge] = useState('0');
  const [isActive, setIsActive] = useState(true);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAdminMastersApi('shipping-charges');
      setRecords(list);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load shipment charges',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const openCreate = () => {
    setEditing(null);
    setTitle('Gujarat Shipping Charge');
    setZone('gujarat');
    setCharge('0');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (item: MasterRecordItem) => {
    setEditing(item);
    setTitle(item.title);
    const z = item.data?.zone === 'out_of_state' ? 'out_of_state' : 'gujarat';
    setZone(z);
    setCharge(
      typeof item.data?.charge === 'number' ? String(item.data.charge) : '0',
    );
    setIsActive(item.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const numericCharge = Number(charge);
    if (!cleanTitle) {
      showToast('Charge title is required');
      return;
    }
    if (Number.isNaN(numericCharge) || numericCharge < 0) {
      showToast('Enter a valid shipping charge amount (0 or above)');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: cleanTitle,
        isActive,
        data: {
          zone,
          charge: Math.round(numericCharge),
        },
      };

      if (editing) {
        await updateAdminMasterApi('shipping-charges', editing.id, payload);
        showToast('Shipment charge updated');
      } else {
        await createAdminMasterApi('shipping-charges', payload);
        showToast('Shipment charge created');
      }
      setModalOpen(false);
      await loadRecords();
      await loadSiteMasters();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save shipment charge',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: MasterRecordItem) => {
    try {
      await updateAdminMasterApi('shipping-charges', item.id, {
        isActive: !item.isActive,
      });
      showToast(
        `${item.title} ${!item.isActive ? 'activated' : 'disabled'}`,
      );
      await loadRecords();
      await loadSiteMasters();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminMasterApi('shipping-charges', deleteTarget.id);
      showToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
      await loadRecords();
      await loadSiteMasters();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<MasterRecordItem>[] = [
    {
      key: 'title',
      header: 'Charge Name',
      render: (r) => <strong>{r.title}</strong>,
    },
    {
      key: 'zone',
      header: 'Region / Zone',
      render: (r) => (
        <GlobalBadge tone={r.data?.zone === 'gujarat' ? 'info' : 'accent'}>
          {r.data?.zone === 'out_of_state' ? 'Out of State' : 'Gujarat'}
        </GlobalBadge>
      ),
    },
    {
      key: 'charge',
      header: 'Charge (₹)',
      render: (r) => (
        <strong>
          {formatCurrency(
            typeof r.data?.charge === 'number' ? r.data.charge : 0,
          )}
        </strong>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => (
        <button
          type="button"
          onClick={() => void handleToggleActive(r)}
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
              tone: 'danger',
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
        title="Shipment Charges"
        subtitle="Configure active delivery charges for Gujarat and Out of State orders."
        actions={
          <GlobalButton variant="primary" size="sm" onClick={openCreate}>
            <Plus size={15} /> Add Charge
          </GlobalButton>
        }
      />

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          columns={columns}
          data={records}
          loading={loading}
          searchable
          searchPlaceholder="Search shipment charges..."
          emptyMessage="No shipment charges configured yet. Add Gujarat and Out of State charges."
        />
      </GlobalCard>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit — ${editing.title}` : 'Add Shipment Charge'}
        size="md"
      >
        <form
          onSubmit={(e) => void handleSave(e)}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <GlobalInput
            id="chargeTitle"
            label="Charge Name"
            required
            placeholder="e.g., Gujarat Standard Delivery"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="form-row">
            <GlobalSelect
              id="chargeZone"
              label="Region / Zone"
              value={zone}
              onChange={(e) => {
                const nextZone = e.target.value as ShippingZone;
                setZone(nextZone);
                if (!editing) {
                  setTitle(
                    nextZone === 'gujarat'
                      ? 'Gujarat Shipping Charge'
                      : 'Out of State Shipping Charge',
                  );
                }
              }}
              options={[
                { value: 'gujarat', label: 'Gujarat' },
                { value: 'out_of_state', label: 'Out of State' },
              ]}
            />
            <GlobalInput
              id="chargeAmount"
              type="number"
              label="Shipping Charge (₹)"
              required
              min={0}
              value={charge}
              onChange={(e) => setCharge(e.target.value)}
            />
          </div>

          <GlobalCheckbox
            label="Active (auto-apply at checkout when PIN / State matches)"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <GlobalButton
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </GlobalButton>
            <GlobalButton type="submit" variant="primary" loading={saving}>
              {editing ? 'Save Changes' : 'Add Charge'}
            </GlobalButton>
          </div>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        loading={deleting}
        title="Delete Shipment Charge"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </>
  );
}
