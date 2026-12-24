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
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { MasterRecordItem } from '@/types';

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

interface CatalogFormState {
  title: string;
  code: string;
  images: [string, string, string];
  category: string;
  productsName: string;
  vehicleType: string;
  compatibleModels: string;
  description: string;
  isActive: boolean;
}

const INITIAL_FORM: CatalogFormState = {
  title: '',
  code: '',
  images: ['', '', ''],
  category: 'Chandeliers',
  productsName: '',
  vehicleType: 'Living & Dining',
  compatibleModels: '',
  description: '',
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

function readCatalogImages(item: MasterRecordItem): string[] {
  const raw = item.data?.images;
  const fromData = Array.isArray(raw)
    ? raw.filter((img): img is string => typeof img === 'string' && Boolean(img.trim()))
    : [];
  if (fromData.length > 0) return fromData.slice(0, 3);
  return item.image ? [item.image] : [];
}

export function CatalogMasterManager() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const loadSiteMasters = useStorefrontStore((s) => s.loadSiteMasters);

  const [items, setItems] = useState<MasterRecordItem[]>([]);
  const [masterCategories, setMasterCategories] = useState<MasterRecordItem[]>([]);
  const [masterVehicleTypes, setMasterVehicleTypes] = useState<MasterRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MasterRecordItem | null>(null);
  const [form, setForm] = useState<CatalogFormState>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<MasterRecordItem | null>(null);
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
      const [catalogList, cats, vTypes] = await Promise.all([
        fetchAdminMastersApi('catalogs', {
          q: search.trim() || undefined,
          status: statusFilter,
        }),
        fetchAdminMastersApi('categories', { status: 'active' }).catch(
          () => [] as MasterRecordItem[],
        ),
        fetchAdminMastersApi('vehicle-types', { status: 'active' }).catch(
          () => [] as MasterRecordItem[],
        ),
      ]);
      setItems(catalogList);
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

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...INITIAL_FORM,
      category:
        masterCategories[0]?.title?.trim() || FALLBACK_CATEGORIES[0],
      vehicleType:
        masterVehicleTypes[0]?.title?.trim() || FALLBACK_VEHICLE_TYPES[0],
    });
    setModalOpen(true);
  };

  const openEdit = (item: MasterRecordItem) => {
    setEditing(item);
    const existingImages = readCatalogImages(item);
    setForm({
      title: item.title || '',
      code: item.code || '',
      images: [
        existingImages[0] || '',
        existingImages[1] || '',
        existingImages[2] || '',
      ],
      category: readStringData(
        item.data,
        'category',
        masterCategories[0]?.title?.trim() || FALLBACK_CATEGORIES[0],
      ),
      productsName:
        readStringData(item.data, 'productsName') ||
        readStringData(item.data, 'brand'),
      vehicleType: readStringData(
        item.data,
        'vehicleType',
        masterVehicleTypes[0]?.title?.trim() || FALLBACK_VEHICLE_TYPES[0],
      ),
      compatibleModels: readStringData(item.data, 'compatibleModels'),
      description: item.description || '',
      isActive: item.isActive !== false,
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

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Catalog Name is required');
      return;
    }

    const cleanedImages = form.images.map((s) => s.trim()).filter(Boolean);
    const internalCode =
      form.code.trim() ||
      editing?.code ||
      `CAT-${Date.now().toString(36).toUpperCase()}`;

    setSaving(true);
    try {
      const payload: Partial<MasterRecordItem> = {
        title: form.title.trim(),
        code: internalCode.toUpperCase(),
        image: cleanedImages[0] || '',
        description: form.description.trim() || '',
        isActive: form.isActive,
        data: {
          category: form.category,
          productsName: form.productsName.trim(),
          brand: form.productsName.trim(),
          vehicleType: form.vehicleType,
          compatibleModels: form.compatibleModels.trim(),
          images: cleanedImages,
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
      await Promise.all([loadData(), loadSiteMasters()]);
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
      await Promise.all([loadData(), loadSiteMasters()]);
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
      await Promise.all([loadData(), loadSiteMasters()]);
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
      render: (r) => {
        const cover = readCatalogImages(r)[0];
        return cover ? (
          <img
            src={cover}
            alt={r.title}
            style={{
              width: 48,
              height: 38,
              objectFit: 'cover',
              borderRadius: 6,
              border: '1px solid var(--border-color)',
            }}
          />
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            —
          </span>
        );
      },
    },
    {
      key: 'title',
      header: 'Catalog Name',
      sortable: true,
      render: (r) => {
        const productsName =
          readStringData(r.data, 'productsName') ||
          readStringData(r.data, 'brand');
        const vehicleType = readStringData(r.data, 'vehicleType');
        return (
          <div>
            <strong>{r.title}</strong>
            {(productsName || vehicleType) && (
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {[productsName, vehicleType].filter(Boolean).join(' • ')}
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
      key: 'images',
      header: 'Images',
      render: (r) => {
        const count = readCatalogImages(r).length;
        return (
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
            {count} {count === 1 ? 'image' : 'images'}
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
        subtitle="Create and manage visual Saturn Light lookbooks with images, luminaire highlights, space applications, and descriptions."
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
              placeholder="Search by catalog name, luminaire series, or room space..."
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
          searchable={false}
          pageSize={10}
          onRowClick={openEdit}
        />
      </GlobalCard>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Catalog (${editing.title})` : 'Add Catalog'}
        size="lg"
      >
        <form onSubmit={handleSave} className="auth-form">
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

          <div className="form-row">
            <GlobalSelect
              id="catalogCategory"
              label="2. Catalog Category"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
              options={categoryOptions}
            />
            <GlobalInput
              id="catalogProductsName"
              label="3. Products Name"
              placeholder="e.g., Aurelia Crystal Chandelier, Lumea Linear Pendant"
              value={form.productsName}
              onChange={(e) =>
                setForm((f) => ({ ...f, productsName: e.target.value }))
              }
            />
          </div>

          <div className="form-row">
            <GlobalSelect
              id="catalogVehicleType"
              label="4. Space / Application"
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
              label="5. Recommended Spaces & Specs"
              placeholder="e.g., Living Rooms, Duplex Foyers & Boutique Suites"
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
              6. Catalog Images (Up to 3 Images)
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
                    {idx === 0 ? ' (Cover)' : ''}
                  </span>

                  {form.images[idx] ? (
                    <img
                      src={form.images[idx]}
                      alt={`Catalog preview ${idx + 1}`}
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
            id="catalogDesc"
            label="7. Catalog Description"
            rows={3}
            placeholder="Describe this catalog collection..."
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />

          <GlobalSelect
            id="catalogStatus"
            label="8. Catalog Status"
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
