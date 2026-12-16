import { CheckCircle2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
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
  GlobalTextarea,
  type TableColumn,
} from '@/components/ui';
import {
  createAdminMasterApi,
  deleteAdminMasterApi,
  fetchAdminMastersApi,
  updateAdminMasterApi,
} from '@/services/admin.service';
import { fetchProducts } from '@/services/storefront.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { MasterRecordItem, Product } from '@/types';

const FALLBACK_CATEGORIES = ['Car Accessories', 'Lighting', 'Interior Accessories', 'Exterior Accessories'];
const FALLBACK_VEHICLE_TYPES = ['Car', 'Bike', 'Motorcycle', 'Universal'];

interface CatalogFormState {
  title: string;
  code: string;
  image: string;
  category: string;
  brand: string;
  vehicleType: string;
  compatibleModels: string;
  description: string;
  productIds: string[];
  isActive: boolean;
}

const INITIAL_FORM: CatalogFormState = {
  title: '',
  code: '',
  image: '',
  category: 'Car Accessories',
  brand: '',
  vehicleType: 'Car',
  compatibleModels: '',
  description: '',
  productIds: [],
  isActive: true,
};

function readStringData(
  data: Record<string, unknown> | undefined,
  key: string,
  fallback = '',
): string {
  const val = data?.[key];
  return typeof val === 'string' ? val : fallback;
}

function readStringArrayData(
  data: Record<string, unknown> | undefined,
  key: string,
): string[] {
  const val = data?.[key];
  return Array.isArray(val)
    ? val.filter((item): item is string => typeof item === 'string')
    : [];
}

export function CatalogMasterManager() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [items, setItems] = useState<MasterRecordItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [masterCategories, setMasterCategories] = useState<MasterRecordItem[]>([]);
  const [masterVehicleTypes, setMasterVehicleTypes] = useState<MasterRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MasterRecordItem | null>(null);
  const [form, setForm] = useState<CatalogFormState>(INITIAL_FORM);
  const [productSearch, setProductSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<MasterRecordItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const categoryOptions = useMemo(() => {
    const names = masterCategories
      .map((c) => c.title?.trim())
      .filter((t): t is string => Boolean(t));
    const list = names.length > 0 ? names : FALLBACK_CATEGORIES;
    const unique = new Set(list);
    if (form.category && !unique.has(form.category)) {
      unique.add(form.category);
    }
    return Array.from(unique).map((c) => ({ value: c, label: c }));
  }, [masterCategories, form.category]);

  const vehicleTypeOptions = useMemo(() => {
    const names = masterVehicleTypes
      .map((v) => v.title?.trim())
      .filter((t): t is string => Boolean(t));
    const list = names.length > 0 ? names : FALLBACK_VEHICLE_TYPES;
    const unique = new Set(list);
    if (form.vehicleType && !unique.has(form.vehicleType)) {
      unique.add(form.vehicleType);
    }
    return Array.from(unique).map((v) => ({ value: v, label: v }));
  }, [masterVehicleTypes, form.vehicleType]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [catalogList, productList, cats, vTypes] = await Promise.all([
        fetchAdminMastersApi('catalogs', {
          q: search.trim() || undefined,
          status: statusFilter,
        }),
        fetchProducts().catch(() => [] as Product[]),
        fetchAdminMastersApi('categories', { status: 'active' }).catch(
          () => [] as MasterRecordItem[],
        ),
        fetchAdminMastersApi('vehicle-types', { status: 'active' }).catch(
          () => [] as MasterRecordItem[],
        ),
      ]);
      setItems(catalogList);
      setProducts(productList);
      setMasterCategories(cats);
      setMasterVehicleTypes(vTypes);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load Catalog Master',
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.sku || p.id).toLowerCase().includes(q) ||
        String(p.category || '')
          .toLowerCase()
          .includes(q),
    );
  }, [products, productSearch]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...INITIAL_FORM,
      category:
        masterCategories[0]?.title?.trim() || FALLBACK_CATEGORIES[0],
      vehicleType:
        masterVehicleTypes[0]?.title?.trim() || FALLBACK_VEHICLE_TYPES[0],
    });
    setProductSearch('');
    setModalOpen(true);
  };

  const openEdit = (item: MasterRecordItem) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      code: item.code || '',
      image: item.image || '',
      category: readStringData(
        item.data,
        'category',
        masterCategories[0]?.title?.trim() || FALLBACK_CATEGORIES[0],
      ),
      brand: readStringData(item.data, 'brand'),
      vehicleType: readStringData(
        item.data,
        'vehicleType',
        masterVehicleTypes[0]?.title?.trim() || FALLBACK_VEHICLE_TYPES[0],
      ),
      compatibleModels: readStringData(item.data, 'compatibleModels'),
      description: item.description || '',
      productIds: readStringArrayData(item.data, 'productIds'),
      isActive: item.isActive !== false,
    });
    setProductSearch('');
    setModalOpen(true);
  };

  const handleCoverImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Cover image must be under 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleProduct = (productId: string) => {
    setForm((prev) => {
      const exists = prev.productIds.includes(productId);
      return {
        ...prev,
        productIds: exists
          ? prev.productIds.filter((id) => id !== productId)
          : [...prev.productIds, productId],
      };
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Catalog Name is required');
      return;
    }
    if (!form.code.trim()) {
      showToast('Catalog Code / SKU is required');
      return;
    }

    setSaving(true);
    try {
      const payload: Partial<MasterRecordItem> = {
        title: form.title.trim(),
        code: form.code.trim().toUpperCase(),
        image: form.image || undefined,
        description: form.description.trim() || undefined,
        isActive: form.isActive,
        data: {
          category: form.category,
          brand: form.brand.trim(),
          vehicleType: form.vehicleType,
          compatibleModels: form.compatibleModels.trim(),
          productIds: form.productIds,
        },
      };

      if (editing) {
        await updateAdminMasterApi('catalogs', editing.id, payload);
        showToast('Catalog updated');
      } else {
        await createAdminMasterApi('catalogs', payload);
        showToast('Catalog created');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save catalog');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: MasterRecordItem) => {
    try {
      await updateAdminMasterApi('catalogs', item.id, {
        isActive: !item.isActive,
      });
      showToast(
        `${item.title} marked as ${!item.isActive ? 'Active' : 'Inactive'}`,
      );
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminMasterApi('catalogs', deleteTarget.id);
      showToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete catalog',
      );
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<MasterRecordItem>[] = [
    {
      key: 'image',
      header: 'Cover',
      render: (r) =>
        r.image ? (
          <img
            src={r.image}
            alt={r.title}
            style={{
              width: 44,
              height: 36,
              objectFit: 'cover',
              borderRadius: 6,
              border: '1px solid var(--border-color)',
            }}
          />
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            —
          </span>
        ),
    },
    {
      key: 'code',
      header: 'Code / SKU',
      render: (r) => <code>{r.code || '—'}</code>,
    },
    {
      key: 'title',
      header: 'Catalog Name',
      sortable: true,
      render: (r) => {
        const brand = readStringData(r.data, 'brand');
        const vehicleType = readStringData(r.data, 'vehicleType');
        return (
          <div>
            <strong>{r.title}</strong>
            {(brand || vehicleType) && (
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {[brand, vehicleType].filter(Boolean).join(' • ')}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => {
        const cat = readStringData(r.data, 'category');
        return cat ? <GlobalBadge tone="info">{cat}</GlobalBadge> : '—';
      },
    },
    {
      key: 'products',
      header: 'Assigned Products',
      render: (r) => {
        const count = readStringArrayData(r.data, 'productIds').length;
        return (
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
            {count} {count === 1 ? 'product' : 'products'}
          </span>
        );
      },
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => (
        <button
          type="button"
          onClick={() => void handleToggleActive(r)}
          style={{
            background: 'transparent',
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
        title="Catalog Master"
        subtitle="Manage curated automotive catalogs, cover images, vehicle compatibility, and assigned products."
        actions={
          <GlobalButton variant="primary" size="sm" onClick={openCreate}>
            <Plus size={15} /> Add Catalog
          </GlobalButton>
        }
      />

      <GlobalCard variant="basic" padding="md">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem',
            alignItems: 'flex-end',
          }}
        >
          <div style={{ flex: '1 1 260px' }}>
            <GlobalInput
              label="Search Catalogs"
              placeholder="Search by name, SKU, brand, or vehicle model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ width: 170 }}>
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
          loading={loading}
          pageSize={10}
        />
      </GlobalCard>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Catalog (${editing.title})` : 'Add Catalog'}
        size="lg"
      >
        <form onSubmit={handleSave} className="auth-form">
          <div className="form-row">
            <GlobalInput
              id="catalogName"
              label="1. Catalog Name"
              required
              placeholder="e.g., 2026 LED Lighting Collection"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
            />
            <GlobalInput
              id="catalogCode"
              label="2. Catalog Code / SKU"
              required
              placeholder="e.g., CAT-LED-2026"
              value={form.code}
              onChange={(e) =>
                setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
              }
            />
          </div>

          <div className="form-row">
            <GlobalSelect
              id="catalogCategory"
              label="4. Catalog Category"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
              options={categoryOptions}
            />
            <GlobalInput
              id="catalogBrand"
              label="5. Brand Name"
              placeholder="e.g., Optional Motors OEM+"
              value={form.brand}
              onChange={(e) =>
                setForm((f) => ({ ...f, brand: e.target.value }))
              }
            />
          </div>

          <div className="form-row">
            <GlobalSelect
              id="catalogVehicleType"
              label="6. Vehicle Type"
              value={form.vehicleType}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  vehicleType: e.target.value,
                }))
              }
              options={vehicleTypeOptions}
            />
            <GlobalInput
              id="catalogModels"
              label="7. Compatible Vehicle Models"
              placeholder="e.g., Swift, Creta, Nexon, Apache RR 310"
              value={form.compatibleModels}
              onChange={(e) =>
                setForm((f) => ({ ...f, compatibleModels: e.target.value }))
              }
            />
          </div>

          <div>
            <label
              className="field-label"
              style={{ display: 'block', marginBottom: '0.45rem' }}
            >
              3. Catalog Image / Cover Image
            </label>
            <div
              style={{
                border: '1px dashed var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                background: 'var(--bg-surface)',
              }}
            >
              {form.image ? (
                <img
                  src={form.image}
                  alt="Catalog cover preview"
                  style={{
                    height: 64,
                    width: 96,
                    objectFit: 'cover',
                    borderRadius: 6,
                    border: '1px solid var(--border-color)',
                  }}
                />
              ) : (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  No cover image uploaded
                </span>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.82rem',
                    color: 'var(--accent)',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  <Upload size={14} />{' '}
                  {form.image ? 'Change Image' : 'Upload Cover Image'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverImage}
                    style={{ display: 'none' }}
                  />
                </label>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, image: '' }))}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--danger)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <GlobalTextarea
            id="catalogDesc"
            label="8. Catalog Description"
            rows={3}
            placeholder="Describe this catalog collection..."
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />

          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.4rem',
              }}
            >
              <label className="field-label">
                9. Select / Assign Products ({form.productIds.length} selected)
              </label>
            </div>
            <GlobalInput
              placeholder="Filter products by name or SKU..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
            />
            <div
              style={{
                marginTop: '0.45rem',
                maxHeight: 170,
                overflowY: 'auto',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.5rem 0.65rem',
                display: 'grid',
                gap: '0.35rem',
                background: 'var(--bg-surface)',
              }}
            >
              {filteredProducts.length === 0 ? (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  No products found.
                </span>
              ) : (
                filteredProducts.map((p) => (
                  <GlobalCheckbox
                    key={p.id}
                    id={`cat-prod-${p.id}`}
                    label={`${p.name} (${p.sku || p.id.toUpperCase()})`}
                    checked={form.productIds.includes(p.id)}
                    onChange={() => toggleProduct(p.id)}
                  />
                ))
              )}
            </div>
          </div>

          <GlobalSelect
            id="catalogStatus"
            label="10. Catalog Status"
            value={form.isActive ? 'active' : 'inactive'}
            onChange={(e) =>
              setForm((f) => ({ ...f, isActive: e.target.value === 'active' }))
            }
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />

          <GlobalButton type="submit" variant="primary" loading={saving} fullWidth>
            {editing ? 'Save Catalog Changes' : 'Create Catalog'}
          </GlobalButton>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Catalog"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </>
  );
}
