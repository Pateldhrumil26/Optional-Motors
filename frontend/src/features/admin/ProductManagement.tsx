import { CheckCircle2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import {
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
  createAdminProductApi,
  deleteAdminProductApi,
  fetchAdminMastersApi,
  updateAdminProductApi,
} from '@/services/admin.service';
import { fetchProducts } from '@/services/storefront.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { MasterRecordItem, Product, VehicleType } from '@/types';
import { formatCurrency } from '@/utils/format';

const FALLBACK_CATEGORIES = ['Car Accessories', 'Lighting', 'Interior Accessories', 'Exterior Accessories'];
const FALLBACK_VEHICLE_TYPES = ['Car', 'Bike', 'Motorcycle', 'Universal'];

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: 'Car Accessories',
  brand: '',
  vehicleType: 'Car' as VehicleType,
  compatibleModels: '',
  description: '',
  mrp: '',
  price: '',
  images: ['', '', ''] as [string, string, string],
  featured: false,
};

export function ProductManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [products, setProducts] = useState<Product[]>([]);
  const [masterCategories, setMasterCategories] = useState<MasterRecordItem[]>([]);
  const [masterVehicleTypes, setMasterVehicleTypes] = useState<MasterRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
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

  const loadProducts = async () => {
    setLoading(true);
    try {
      const [list, cats, vTypes] = await Promise.all([
        fetchProducts(),
        fetchAdminMastersApi('categories', { status: 'active' }).catch(() => []),
        fetchAdminMastersApi('vehicle-types', { status: 'active' }).catch(() => []),
      ]);
      setProducts(list);
      setMasterCategories(cats);
      setMasterVehicleTypes(vTypes);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    const defaultCategory =
      masterCategories[0]?.title?.trim() || FALLBACK_CATEGORIES[0];
    const defaultVehicleType =
      masterVehicleTypes[0]?.title?.trim() || FALLBACK_VEHICLE_TYPES[0];
    setForm({
      ...INITIAL_FORM,
      category: defaultCategory,
      vehicleType: defaultVehicleType,
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    const existingImages =
      p.images && p.images.length > 0 ? p.images : [p.image];
    setForm({
      name: p.name,
      sku: p.sku || p.id.toUpperCase(),
      category: String(p.category || 'Car'),
      brand: p.brand || '',
      vehicleType: p.vehicleType || 'Universal',
      compatibleModels: p.compatibleModels || '',
      description: p.description,
      mrp: String(p.mrp ?? p.price),
      price: String(p.price),
      images: [
        existingImages[0] || '',
        existingImages[1] || '',
        existingImages[2] || '',
      ],
      featured: p.featured,
    });
    setModalOpen(true);
  };

  const handleImageFile = (idx: 0 | 1 | 2, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Each image must be under 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => {
          const nextImages: [string, string, string] = [...prev.images] as [
            string,
            string,
            string,
          ];
          nextImages[idx] = reader.result as string;
          return { ...prev, images: nextImages };
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const mrpNum = Number(form.mrp) || 0;
  const priceNum = Number(form.price) || 0;
  const savings = mrpNum > priceNum && priceNum >= 0 ? mrpNum - priceNum : 0;
  const discountPercent =
    mrpNum > priceNum && mrpNum > 0 ? Math.round((savings / mrpNum) * 100) : 0;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedImages = form.images.map((s) => s.trim()).filter(Boolean);
    if (cleanedImages.length === 0) {
      showToast('Please provide at least 1 product image');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        category: form.category,
        brand: form.brand.trim() || undefined,
        vehicleType: form.vehicleType,
        compatibleModels: form.compatibleModels.trim() || undefined,
        description: form.description.trim(),
        mrp: form.mrp ? Number(form.mrp) : undefined,
        price: Number(form.price),
        image: cleanedImages[0],
        images: cleanedImages,
        featured: form.featured,
        inStock: true,
      };

      if (editingId) {
        await updateAdminProductApi(editingId, payload);
        showToast('Product updated');
      } else {
        await createAdminProductApi(payload);
        showToast('Product created');
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    const nextState = product.inStock === false;
    try {
      await updateAdminProductApi(product.id, { inStock: nextState });
      showToast(`${product.name} ${nextState ? 'activated' : 'disabled'}`);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update product status',
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminProductApi(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete product',
      );
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<Product>[] = [
    {
      key: 'sku',
      header: 'SKU / Code',
      render: (r) => <code>{r.sku || r.id.toUpperCase()}</code>,
    },
    {
      key: 'name',
      header: 'Product Name',
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.name}</strong>
          {r.brand && (
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {r.brand} • {r.vehicleType || 'Universal'}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => <GlobalBadge tone="info">{r.category}</GlobalBadge>,
    },
    {
      key: 'price',
      header: 'MRP / Selling Price',
      sortable: true,
      render: (r) => {
        const disc =
          r.discountPercent ??
          (r.mrp && r.mrp > r.price
            ? Math.round(((r.mrp - r.price) / r.mrp) * 100)
            : 0);
        return (
          <div>
            <strong>{formatCurrency(r.price)}</strong>
            {r.mrp && r.mrp > r.price && (
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                <span style={{ textDecoration: 'line-through' }}>
                  {formatCurrency(r.mrp)}
                </span>{' '}
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                  ({disc}% OFF)
                </span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'inStock',
      header: 'Status',
      render: (r) => {
        const active = r.inStock !== false;
        return (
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
            <GlobalBadge tone={active ? 'success' : 'danger'}>
              {active ? 'Active' : 'Disabled'}
            </GlobalBadge>
          </button>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => {
        const active = r.inStock !== false;
        return (
          <ActionMenu
            items={[
              {
                label: 'Edit',
                icon: <Pencil size={14} />,
                onClick: () => openEdit(r),
              },
              {
                label: active ? 'Disable' : 'Activate',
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
        );
      },
    },
  ];

  return (
    <>
      <GlobalPageHeader
        title="Product Management"
        subtitle="Manage Optional Motors products, 3-image galleries, vehicle compatibility, and MRP/discount pricing."
        actions={
          <GlobalButton variant="primary" size="sm" onClick={openCreate}>
            <Plus size={15} /> Add Product
          </GlobalButton>
        }
      />

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          columns={columns}
          data={products}
          loading={loading}
          searchable
          searchPlaceholder="Search by name, SKU, brand, or vehicle..."
          pageSize={10}
        />
      </GlobalCard>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit Product (${editingId})` : 'Add New Product'}
        size="lg"
      >
        <form onSubmit={handleSave} className="auth-form">
          <div className="form-row">
            <GlobalInput
              id="prodName"
              label="1. Product Name"
              required
              placeholder="e.g., ProBeam H7 LED Headlight Kit"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <GlobalInput
              id="prodSku"
              label="3. Product SKU / Code"
              required
              placeholder="e.g., OM-LED-109"
              value={form.sku}
              onChange={(e) =>
                setForm((f) => ({ ...f, sku: e.target.value.toUpperCase() }))
              }
            />
          </div>

          <div className="form-row">
            <GlobalSelect
              id="prodCategory"
              label="4. Category"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
              options={categoryOptions}
            />
            <GlobalInput
              id="prodBrand"
              label="5. Brand Name"
              placeholder="e.g., Optional Motors OEM+"
              value={form.brand}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <GlobalSelect
              id="prodVehicleType"
              label="6. Vehicle Type"
              value={form.vehicleType}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  vehicleType: e.target.value as VehicleType,
                }))
              }
              options={vehicleTypeOptions}
            />
            <GlobalInput
              id="prodModels"
              label="7. Compatible Vehicle Model"
              placeholder="e.g., Swift, Creta, Nexon / Universal"
              value={form.compatibleModels}
              onChange={(e) =>
                setForm((f) => ({ ...f, compatibleModels: e.target.value }))
              }
            />
          </div>

          <div className="form-row">
            <GlobalInput
              id="prodMrp"
              type="number"
              label="9. MRP / Regular Price (₹)"
              placeholder="e.g., 3999"
              value={form.mrp}
              onChange={(e) => setForm((f) => ({ ...f, mrp: e.target.value }))}
            />
            <GlobalInput
              id="prodPrice"
              type="number"
              label="10. Selling Price (₹)"
              required
              placeholder="e.g., 2999"
              value={form.price}
              onChange={(e) =>
                setForm((f) => ({ ...f, price: e.target.value }))
              }
              hint={
                discountPercent > 0
                  ? `Auto Discount: ${discountPercent}% OFF (Customer saves ${formatCurrency(savings)})`
                  : 'Enter MRP higher than Selling Price to auto-calculate discount'
              }
            />
          </div>

          <div>
            <label
              className="field-label"
              style={{ display: 'block', marginBottom: '0.45rem' }}
            >
              2. Product Images (Up to 3 Images) *
            </label>
            <div className="form-row form-row-3">
              {([0, 1, 2] as const).map((idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px dashed var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    minHeight: 136,
                    background: 'var(--bg-surface)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Image {idx + 1}
                    {idx === 0 ? ' (Primary)' : ''}
                  </span>

                  {form.images[idx] ? (
                    <img
                      src={form.images[idx]}
                      alt={`Preview ${idx + 1}`}
                      style={{
                        height: 64,
                        width: '100%',
                        objectFit: 'contain',
                        borderRadius: 6,
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      No image uploaded
                    </span>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                    }}
                  >
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.78rem',
                        color: 'var(--accent)',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      <Upload size={13} />{' '}
                      {form.images[idx] ? 'Change' : 'Upload File'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFile(idx, e)}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {form.images[idx] && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => {
                            const next: [string, string, string] = [
                              ...f.images,
                            ] as [string, string, string];
                            next[idx] = '';
                            return { ...f, images: next };
                          })
                        }
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--danger)',
                          fontSize: '0.75rem',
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
              ))}
            </div>
          </div>

          <GlobalTextarea
            id="prodDesc"
            label="8. Product Description"
            required
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />

          <div className="auth-row-between">
            <GlobalCheckbox
              id="prodFeatured"
              label="Featured product"
              checked={form.featured}
              onChange={(e) =>
                setForm((f) => ({ ...f, featured: e.target.checked }))
              }
            />
          </div>

          <GlobalButton type="submit" variant="primary" loading={saving} fullWidth>
            {editingId ? 'Save Product Changes' : 'Create Product'}
          </GlobalButton>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </>
  );
}
