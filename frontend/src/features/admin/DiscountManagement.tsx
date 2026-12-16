import {
  CalendarClock,
  CheckCircle2,
  IndianRupee,
  Pencil,
  Percent,
  Plus,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalCheckbox,
  GlobalConfirmModal,
  GlobalInput,
  GlobalModal,
  GlobalPageHeader,
  GlobalSelect,
  GlobalSwitch,
  GlobalTable,
  type TableColumn,
} from '@/components/ui';
import {
  createAdminDiscountApi,
  deleteAdminDiscountApi,
  fetchAdminDiscountsApi,
  toggleAdminDiscountApi,
  updateAdminDiscountApi,
  type DiscountAnalytics,
  type DiscountApplyTo,
  type DiscountPayload,
  type DiscountRecord,
} from '@/services/discounts.service';
import { fetchProducts } from '@/services/storefront.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/format';

interface DiscountFormState {
  name: string;
  discountPercent: string;
  applyTo: DiscountApplyTo;
  productIds: string[];
  minPurchase: string;
  isActive: boolean;
}

const INITIAL_FORM: DiscountFormState = {
  name: '',
  discountPercent: '10',
  applyTo: 'all',
  productIds: [],
  minPurchase: '0',
  isActive: true,
};

export function DiscountManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [discounts, setDiscounts] = useState<DiscountRecord[]>([]);
  const [analytics, setAnalytics] = useState<DiscountAnalytics | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DiscountRecord | null>(null);
  const [form, setForm] = useState<DiscountFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DiscountRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setProductsLoading(true);
    void fetchProducts()
      .then((list) => setProducts(list))
      .catch(() => setProducts([]))
      .finally(() => setProductsLoading(false));
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminDiscountsApi({
        search: search.trim() || undefined,
        status: statusFilter,
      });
      setDiscounts(res.items);
      setAnalytics(res.analytics);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load discounts');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    const t = setTimeout(() => void loadData(), 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (d: DiscountRecord) => {
    setEditing(d);
    setForm({
      name: d.name,
      discountPercent: String(d.discountPercent ?? 10),
      applyTo: d.applyTo === 'products' ? 'products' : 'all',
      productIds: d.productIds || [],
      minPurchase: String(d.minPurchase || 0),
      isActive: Boolean(d.isActive),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.name.trim().length < 2) {
      setFormError('Discount name must be at least 2 characters.');
      return;
    }
    const pct = Number(form.discountPercent || 0);
    if (Number.isNaN(pct) || pct < 0 || pct > 95) {
      setFormError('Discount (%) must be between 0 and 95.');
      return;
    }
    if (form.applyTo === 'products' && form.productIds.length === 0) {
      setFormError('Please select at least one product.');
      return;
    }

    const payload: DiscountPayload = {
      name: form.name.trim(),
      discountPercent: pct,
      applyTo: form.applyTo,
      productIds: form.applyTo === 'products' ? form.productIds : [],
      minPurchase: Number(form.minPurchase || 0),
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editing) {
        await updateAdminDiscountApi(editing.id, payload);
        showToast('Discount updated successfully');
      } else {
        await createAdminDiscountApi(payload);
        showToast('Discount created successfully');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not save discount',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (d: DiscountRecord) => {
    try {
      await toggleAdminDiscountApi(d.id);
      showToast(`${d.name} ${d.isActive ? 'deactivated' : 'activated'}`);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to toggle discount');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminDiscountApi(deleteTarget.id);
      showToast('Discount deleted');
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete discount');
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<DiscountRecord>[] = [
    {
      key: 'name',
      header: 'Discount Name',
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.name}</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {r.applyTo === 'all'
              ? 'All Products'
              : `${r.productIds.length} product(s)`}
          </div>
        </div>
      ),
    },
    {
      key: 'discountPercent',
      header: 'Discount %',
      sortable: true,
      render: (r) => <GlobalBadge tone="accent">{r.discountPercent}% OFF</GlobalBadge>,
    },
    {
      key: 'minPurchase',
      header: 'Min Purchase',
      sortable: true,
      render: (r) =>
        r.minPurchase > 0 ? formatCurrency(r.minPurchase) : 'No minimum',
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <GlobalBadge tone={r.status === 'active' ? 'success' : 'warning'}>
          {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
        </GlobalBadge>
      ),
    },
    {
      key: 'usedCount',
      header: 'Usage',
      sortable: true,
    },
    {
      key: 'revenueGenerated',
      header: 'Revenue',
      sortable: true,
      render: (r) => <strong>{formatCurrency(r.revenueGenerated)}</strong>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <GlobalButton
            variant="outline"
            size="sm"
            onClick={() => void handleToggle(r)}
          >
            {r.isActive ? 'Deactivate' : 'Activate'}
          </GlobalButton>
          <GlobalButton
            variant="secondary"
            size="sm"
            leftIcon={<Pencil size={13} />}
            onClick={() => openEdit(r)}
          >
            Edit
          </GlobalButton>
          <GlobalButton
            variant="danger"
            size="sm"
            leftIcon={<Trash2 size={13} />}
            onClick={() => setDeleteTarget(r)}
          >
            Delete
          </GlobalButton>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <GlobalPageHeader
        title="Discounts & Pricing"
        subtitle="Manage percentage offers for all products or specific products."
        actions={
          <GlobalButton
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={openAdd}
          >
            Add Discount
          </GlobalButton>
        }
      />

      {analytics && (
        <div className="kpi-grid">
          <GlobalCard variant="stats" padding="md">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="kpi-card-label">Active Discounts</span>
              <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="kpi-card-value">{analytics.activeCount}</div>
          </GlobalCard>
          <GlobalCard variant="stats" padding="md">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="kpi-card-label">Inactive Discounts</span>
              <CalendarClock size={18} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="kpi-card-value">{analytics.inactiveCount}</div>
          </GlobalCard>
          <GlobalCard variant="stats" padding="md">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="kpi-card-label">Discount Usage</span>
              <Tag size={18} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="kpi-card-value">{analytics.totalUsage}</div>
          </GlobalCard>
          <GlobalCard variant="stats" padding="md">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="kpi-card-label">Revenue Generated</span>
              <IndianRupee size={18} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="kpi-card-value">
              {formatCurrency(analytics.revenueGenerated)}
            </div>
          </GlobalCard>
        </div>
      )}

      <GlobalCard variant="basic" padding="md">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <GlobalInput
            type="search"
            label="Search Discounts"
            placeholder="Search by discount name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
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

        <GlobalTable
          columns={columns}
          data={discounts}
          searchable={false}
          loading={loading}
          emptyMessage="No discounts created yet. Click Add Discount to create your first offer."
        />
      </GlobalCard>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Discount: ${editing.name}` : 'Add Discount'}
        size="md"
      >
        <form
          onSubmit={handleSave}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
        >
          {formError && <GlobalAlert tone="danger">{formError}</GlobalAlert>}

          <div className="form-row">
            <GlobalInput
              label="Discount Name"
              required
              placeholder="e.g., Summer Offer"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <GlobalInput
              type="number"
              label="Discount (%)"
              required
              min={0}
              max={95}
              value={form.discountPercent}
              onChange={(e) =>
                setForm((f) => ({ ...f, discountPercent: e.target.value }))
              }
              leftIcon={<Percent size={15} />}
            />
          </div>

          <GlobalSelect
            label="Apply To"
            value={form.applyTo}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                applyTo: e.target.value as DiscountApplyTo,
              }))
            }
            options={[
              { value: 'all', label: 'All Products' },
              { value: 'products', label: 'Specific Products' },
            ]}
          />

          {form.applyTo === 'products' && (
            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.75rem',
                maxHeight: '190px',
                overflowY: 'auto',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '0.5rem',
              }}
            >
              {productsLoading ? (
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Loading products...
                </span>
              ) : products.length === 0 ? (
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  No products found.
                </span>
              ) : (
                products.map((p) => (
                  <GlobalCheckbox
                    key={p.id}
                    label={`${p.name} (${formatCurrency(p.price)})`}
                    checked={form.productIds.includes(p.id)}
                    onChange={() =>
                      setForm((f) => ({
                        ...f,
                        productIds: f.productIds.includes(p.id)
                          ? f.productIds.filter((id) => id !== p.id)
                          : [...f.productIds, p.id],
                      }))
                    }
                  />
                ))
              )}
            </div>
          )}

          <GlobalInput
            type="number"
            label="Minimum Purchase (₹)"
            min={0}
            value={form.minPurchase}
            onChange={(e) =>
              setForm((f) => ({ ...f, minPurchase: e.target.value }))
            }
          />

          <GlobalSwitch
            label="Active"
            checked={form.isActive}
            onChange={(checked) =>
              setForm((f) => ({ ...f, isActive: checked }))
            }
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
            <GlobalButton
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </GlobalButton>
            <GlobalButton type="submit" variant="primary" loading={saving}>
              {editing ? 'Update Discount' : 'Create Discount'}
            </GlobalButton>
          </div>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Delete Discount"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Existing orders will keep their saved pricing snapshots.`}
        confirmLabel="Delete Discount"
      />
    </div>
  );
}
