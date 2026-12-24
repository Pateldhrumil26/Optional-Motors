import { CheckCircle2, Eye, Pencil, Plus, Trash2, Upload } from 'lucide-react';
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

const FALLBACK_CATEGORIES = [
  'Chandeliers',
  'Pendant Lights',
  'Wall Lights',
  'Table & Floor Lamps',
  'Architectural & Track',
  'Outdoor Lights',
];
const FALLBACK_VEHICLE_TYPES = [
  'Living & Dining',
  'Bedroom & Lounge',
  'Hospitality & Hotel',
  'Commercial & Office',
  'Outdoor & Facade',
];

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: 'Chandeliers',
  brand: 'Saturn Light',
  vehicleType: 'Living & Dining' as VehicleType,
  compatibleModels: '',
  bodyColor: '',
  wattageOptionsText: '',
  cctOptionsText: '3000K Warm White, 4000K Neutral, 3CCT Switchable',
  specSheetUrl: '',
  leadTimeText: '',
  attributesText: '',
  description: '',
  mrp: '',
  price: '',
  images: ['', '', ''] as [string, string, string],
  featured: false,
  isNewArrival: false,
  isBestSeller: false,
  isHotSelling: false,
  madeToOrder: false,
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

  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [activeDetailImg, setActiveDetailImg] = useState(0);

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
        fetchProducts({ includeDisabled: true }),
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
    const attrsText = p.attributes
      ? Object.entries(p.attributes)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n')
      : '';
    setForm({
      name: p.name,
      sku: p.sku || p.id.toUpperCase(),
      category: String(p.category || 'Chandeliers'),
      brand: p.brand || '',
      vehicleType: p.vehicleType || 'Living & Dining',
      compatibleModels: p.compatibleModels || '',
      bodyColor: p.bodyColor || '',
      wattageOptionsText: (p.wattageOptions || []).join(', '),
      cctOptionsText: (p.cctOptions || []).join(', '),
      specSheetUrl: p.specSheetUrl || '',
      leadTimeText: p.leadTimeText || '',
      attributesText: attrsText,
      description: p.description,
      mrp: String(p.mrp ?? p.price),
      price: String(p.price),
      images: [
        existingImages[0] || '',
        existingImages[1] || '',
        existingImages[2] || '',
      ],
      featured: p.featured,
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      isHotSelling: Boolean(p.isHotSelling),
      madeToOrder: Boolean(p.madeToOrder),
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
      let resolvedSku = form.sku.trim();
      if (!resolvedSku && !editingId) {
        const existingIds = new Set(
          products.flatMap((p) => [
            p.id.toLowerCase(),
            (p.sku || '').toLowerCase(),
          ]),
        );
        let seq = products.length + 101;
        while (
          existingIds.has(`om-${seq}`) ||
          existingIds.has(`om-${seq}`.toLowerCase())
        ) {
          seq += 1;
        }
        resolvedSku = `OM-${seq}`;
      }

      const existingProduct = editingId
        ? products.find((p) => p.id === editingId)
        : undefined;

      const parsedAttributes: Record<string, string> = {};
      form.attributesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line) => {
          const idx = line.indexOf(':');
          if (idx > 0) {
            const k = line.slice(0, idx).trim();
            const v = line.slice(idx + 1).trim();
            if (k && v) parsedAttributes[k] = v;
          }
        });

      const wattageOptions = form.wattageOptionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const cctOptions = form.cctOptionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const basePayload = {
        name: form.name.trim(),
        ...(resolvedSku ? { sku: resolvedSku } : {}),
        category: form.category,
        brand: form.brand.trim(),
        vehicleType: form.vehicleType,
        compatibleModels: form.compatibleModels.trim(),
        bodyColor: form.bodyColor.trim(),
        wattageOptions,
        cctOptions,
        specSheetUrl: form.specSheetUrl.trim(),
        leadTimeText: form.leadTimeText.trim(),
        attributes: parsedAttributes,
        description: form.description.trim(),
        price: Number(form.price),
        image: cleanedImages[0],
        images: cleanedImages,
        featured: form.featured,
        isNewArrival: form.isNewArrival,
        isBestSeller: form.isBestSeller,
        isHotSelling: form.isHotSelling,
        madeToOrder: form.madeToOrder,
        inStock: existingProduct ? existingProduct.inStock !== false : true,
      };

      if (editingId) {
        const updated = await updateAdminProductApi(editingId, {
          ...basePayload,
          mrp: form.mrp ? Number(form.mrp) : null,
        });
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? { ...p, ...updated } : p)),
        );
        setViewingProduct((prev) =>
          prev && prev.id === editingId ? { ...prev, ...updated } : prev,
        );
        showToast('Product updated');
        setModalOpen(false);
        await loadProducts();
      } else {
        await createAdminProductApi({
          ...basePayload,
          mrp: form.mrp ? Number(form.mrp) : undefined,
        });
        showToast('Product created');
        setModalOpen(false);
        await loadProducts();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    const nextState = product.inStock === false;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, inStock: nextState } : p)),
    );
    setViewingProduct((prev) =>
      prev && prev.id === product.id ? { ...prev, inStock: nextState } : prev,
    );
    try {
      await updateAdminProductApi(product.id, { inStock: nextState });
      showToast(`${product.name} ${nextState ? 'activated' : 'disabled'}`);
    } catch (err) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, inStock: product.inStock } : p,
        ),
      );
      setViewingProduct((prev) =>
        prev && prev.id === product.id
          ? { ...prev, inStock: product.inStock }
          : prev,
      );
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

  const openDetail = (product: Product) => {
    setViewingProduct(product);
    setActiveDetailImg(0);
  };

  const columns: TableColumn<Product>[] = [
    {
      key: 'name',
      header: 'Product Name',
      sortable: true,
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {r.image && (
            <img
              src={r.image}
              alt={r.name}
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                objectFit: 'cover',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                flexShrink: 0,
              }}
            />
          )}
          <div>
            <strong>{r.name}</strong>
            {(r.brand || r.vehicleType) && (
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {[r.brand, r.vehicleType || 'Universal'].filter(Boolean).join(' • ')}
              </div>
            )}
          </div>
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
                label: 'View Details',
                icon: <Eye size={14} />,
                onClick: () => openDetail(r),
              },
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
        subtitle="Manage Saturn Light luminaires, 3-image galleries, space applications, specifications, and MRP/discount pricing."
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
          searchPlaceholder="Search by name, brand, category, or vehicle..."
          pageSize={10}
          onRowClick={openDetail}
        />
      </GlobalCard>

      <GlobalModal
        open={Boolean(viewingProduct)}
        onClose={() => setViewingProduct(null)}
        title={viewingProduct ? viewingProduct.name : 'Product Details'}
        subtitle={
          viewingProduct
            ? [viewingProduct.category, viewingProduct.brand]
                .filter(Boolean)
                .join(' • ')
            : undefined
        }
        size="lg"
        footer={
          viewingProduct && (
            <>
              <GlobalButton
                variant="outline"
                onClick={() => setViewingProduct(null)}
              >
                Close
              </GlobalButton>
              <GlobalButton
                variant="secondary"
                onClick={() => void handleToggleActive(viewingProduct)}
              >
                <CheckCircle2 size={14} />{' '}
                {viewingProduct.inStock !== false ? 'Disable' : 'Activate'}
              </GlobalButton>
              <GlobalButton
                variant="primary"
                onClick={() => {
                  const target = viewingProduct;
                  setViewingProduct(null);
                  openEdit(target);
                }}
              >
                <Pencil size={14} /> Edit Product
              </GlobalButton>
            </>
          )
        }
      >
        {viewingProduct && (() => {
          const gallery =
            viewingProduct.images && viewingProduct.images.length > 0
              ? viewingProduct.images.filter(Boolean)
              : [viewingProduct.image].filter(Boolean);
          const currentImg = gallery[activeDetailImg] || gallery[0] || '';
          const vActive = viewingProduct.inStock !== false;
          const vDisc =
            viewingProduct.discountPercent ??
            (viewingProduct.mrp && viewingProduct.mrp > viewingProduct.price
              ? Math.round(
                  ((viewingProduct.mrp - viewingProduct.price) /
                    viewingProduct.mrp) *
                    100,
                )
              : 0);

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '1.15rem',
                  alignItems: 'start',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {currentImg && (
                    <div
                      style={{
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface)',
                        padding: '0.6rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: 220,
                      }}
                    >
                      <img
                        src={currentImg}
                        alt={viewingProduct.name}
                        style={{
                          maxHeight: '100%',
                          maxWidth: '100%',
                          objectFit: 'contain',
                          borderRadius: 8,
                        }}
                      />
                    </div>
                  )}
                  {gallery.length > 1 && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {gallery.map((imgUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveDetailImg(idx)}
                          style={{
                            width: 58,
                            height: 58,
                            padding: 3,
                            borderRadius: 8,
                            border:
                              idx === activeDetailImg
                                ? '2px solid var(--accent)'
                                : '1px solid var(--border-color)',
                            background: 'var(--bg-surface)',
                            cursor: 'pointer',
                          }}
                        >
                          <img
                            src={imgUrl}
                            alt={`Thumbnail ${idx + 1}`}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: 5,
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <GlobalBadge tone="info">{viewingProduct.category}</GlobalBadge>
                    <GlobalBadge tone={vActive ? 'success' : 'danger'}>
                      {vActive ? 'Active' : 'Disabled'}
                    </GlobalBadge>
                    {viewingProduct.featured && (
                      <GlobalBadge tone="accent">Featured</GlobalBadge>
                    )}
                  </div>

                  <div
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-surface)',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Selling Price
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: '0.6rem',
                        flexWrap: 'wrap',
                        marginTop: '0.15rem',
                      }}
                    >
                      <strong style={{ fontSize: '1.35rem' }}>
                        {formatCurrency(viewingProduct.price)}
                      </strong>
                      {viewingProduct.mrp &&
                        viewingProduct.mrp > viewingProduct.price && (
                          <>
                            <span
                              style={{
                                textDecoration: 'line-through',
                                color: 'var(--text-muted)',
                                fontSize: '0.9rem',
                              }}
                            >
                              {formatCurrency(viewingProduct.mrp)}
                            </span>
                            <span
                              style={{
                                color: 'var(--success)',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                              }}
                            >
                              {vDisc}% OFF
                            </span>
                          </>
                        )}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.75rem',
                      fontSize: '0.86rem',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Brand Name
                      </div>
                      <strong>{viewingProduct.brand || '—'}</strong>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Space / Application
                      </div>
                      <strong>{viewingProduct.vehicleType || 'Living & Dining'}</strong>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Specifications &amp; Recommended Spaces
                      </div>
                      <strong>{viewingProduct.compatibleModels || 'Residential & Hospitality'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '0.9rem',
                }}
              >
                <div
                  style={{
                    fontSize: '0.76rem',
                    color: 'var(--text-muted)',
                    marginBottom: '0.35rem',
                    fontWeight: 600,
                  }}
                >
                  Product Description
                </div>
                <p
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    lineHeight: 1.65,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {viewingProduct.description}
                </p>
              </div>
            </div>
          );
        })()}
      </GlobalModal>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        size="lg"
      >
        <form onSubmit={handleSave} className="auth-form">
          <GlobalInput
            id="prodName"
            label="1. Product Name"
            required
            placeholder="e.g., Aurelia Double-Ring Crystal LED Chandelier"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />

          <div className="form-row">
            <GlobalSelect
              id="prodCategory"
              label="2. Category"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
              options={categoryOptions}
            />
            <GlobalInput
              id="prodBrand"
              label="3. Brand / Studio Line"
              placeholder="e.g., Saturn Light Atelier"
              value={form.brand}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <GlobalSelect
              id="prodVehicleType"
              label="4. Space / Application"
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
              label="5. Specifications & Recommended Spaces"
              placeholder="e.g., 3CCT (3000K/4000K/6000K) • Living & Dining Room"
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
              label="6. MRP / Regular Price (₹)"
              placeholder="e.g., 3999"
              value={form.mrp}
              onChange={(e) => setForm((f) => ({ ...f, mrp: e.target.value }))}
            />
            <GlobalInput
              id="prodPrice"
              type="number"
              label="7. Selling Price (₹)"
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
              8. Product Images (Up to 3 Images) *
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
            label="9. Product Description"
            required
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />

          <div className="form-row">
            <GlobalInput
              id="prodBodyColor"
              label="Body Finish / Color"
              placeholder="e.g., Brushed Brass, Matte Black"
              value={form.bodyColor}
              onChange={(e) =>
                setForm((f) => ({ ...f, bodyColor: e.target.value }))
              }
            />
            <GlobalInput
              id="prodSpecSheet"
              label="SpecSheet PDF URL (optional)"
              placeholder="https://.../specsheet.pdf"
              value={form.specSheetUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, specSheetUrl: e.target.value }))
              }
            />
          </div>

          <div className="form-row">
            <GlobalInput
              id="prodWattage"
              label="Wattage Options (comma-separated)"
              placeholder="e.g., 5W, 10W, 15W"
              value={form.wattageOptionsText}
              onChange={(e) =>
                setForm((f) => ({ ...f, wattageOptionsText: e.target.value }))
              }
            />
            <GlobalInput
              id="prodCct"
              label="LED Colour / CCT Options (comma-separated)"
              placeholder="e.g., 3000K Warm, 4000K Neutral, 6000K Daylight"
              value={form.cctOptionsText}
              onChange={(e) =>
                setForm((f) => ({ ...f, cctOptionsText: e.target.value }))
              }
            />
          </div>

          <div className="form-row">
            <GlobalInput
              id="prodLeadTime"
              label="Made-to-Order Lead Time (optional)"
              placeholder="e.g., Dispatched in 5–7 business days"
              value={form.leadTimeText}
              onChange={(e) =>
                setForm((f) => ({ ...f, leadTimeText: e.target.value }))
              }
            />
            <GlobalTextarea
              id="prodAttrs"
              label="Technical Specifications (Key: Value per line)"
              rows={3}
              placeholder={'Material: K9 Crystal & Brass\nIP Rating: IP20\nWarranty: 2 Years'}
              value={form.attributesText}
              onChange={(e) =>
                setForm((f) => ({ ...f, attributesText: e.target.value }))
              }
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <GlobalCheckbox
              id="prodFeatured"
              label="Featured"
              checked={form.featured}
              onChange={(e) =>
                setForm((f) => ({ ...f, featured: e.target.checked }))
              }
            />
            <GlobalCheckbox
              id="prodNewArrival"
              label="New Arrival"
              checked={form.isNewArrival}
              onChange={(e) =>
                setForm((f) => ({ ...f, isNewArrival: e.target.checked }))
              }
            />
            <GlobalCheckbox
              id="prodBestSeller"
              label="Best Seller"
              checked={form.isBestSeller}
              onChange={(e) =>
                setForm((f) => ({ ...f, isBestSeller: e.target.checked }))
              }
            />
            <GlobalCheckbox
              id="prodHotSelling"
              label="Hot Selling"
              checked={form.isHotSelling}
              onChange={(e) =>
                setForm((f) => ({ ...f, isHotSelling: e.target.checked }))
              }
            />
            <GlobalCheckbox
              id="prodMadeToOrder"
              label="Made to Order"
              checked={form.madeToOrder}
              onChange={(e) =>
                setForm((f) => ({ ...f, madeToOrder: e.target.checked }))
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
