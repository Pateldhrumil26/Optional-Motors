import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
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
} from '@/components/ui';
import {
  createAdminBannerApi,
  deleteAdminBannerApi,
  fetchAdminBannersApi,
  updateAdminBannerApi,
  type BannerItem,
  type BannerPlacement,
} from '@/services/cms.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const PLACEMENT_OPTIONS = [
  { value: 'hero', label: 'Hero Slideshow' },
  { value: 'space-home', label: 'Space Banner — Home' },
  { value: 'space-hospitality', label: 'Space Banner — Hospitality' },
  { value: 'space-commercial', label: 'Space Banner — Commercial' },
];

const INITIAL_FORM = {
  placement: 'hero' as BannerPlacement,
  eyebrow: '',
  title: '',
  highlight: '',
  subtitle: '',
  image: '/images/products/sl-101.jpg',
  ctaLabel: 'Explore Collection',
  ctaLink: '/products',
  category: 'All',
  secondaryLabel: '',
  secondaryLink: '/#products',
  sortOrder: 1,
  isActive: true,
};

export function BannerManager() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [items, setItems] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BannerItem | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BannerItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminBannersApi());
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load banners');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (b: BannerItem) => {
    setEditing(b);
    setForm({
      placement: b.placement,
      eyebrow: b.eyebrow,
      title: b.title,
      highlight: b.highlight || '',
      subtitle: b.subtitle,
      image: b.image,
      ctaLabel: b.ctaLabel,
      ctaLink: b.ctaLink,
      category: b.category || 'All',
      secondaryLabel: b.secondaryLabel || '',
      secondaryLink: b.secondaryLink || '',
      sortOrder: b.sortOrder,
      isActive: b.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateAdminBannerApi(editing.id, form);
        showToast('Banner updated');
      } else {
        await createAdminBannerApi(form);
        showToast('Banner created');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <GlobalPageHeader
        title="Hero & Space Banners CMS"
        subtitle="Control homepage slideshow slides and editorial space banners (Home, Hospitality, Commercial)."
        actions={
          <GlobalButton variant="primary" size="sm" onClick={openCreate}>
            <Plus size={15} /> Add Banner
          </GlobalButton>
        }
      />

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          loading={loading}
          data={items}
          columns={[
            {
              key: 'image',
              header: 'Preview',
              render: (r) => (
                <img
                  src={r.image}
                  alt={r.title}
                  style={{ width: 72, height: 44, objectFit: 'cover' }}
                />
              ),
            },
            {
              key: 'title',
              header: 'Title',
              render: (r) => (
                <div>
                  <strong>
                    {r.title} {r.highlight}
                  </strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {r.eyebrow}
                  </div>
                </div>
              ),
            },
            {
              key: 'placement',
              header: 'Placement',
              render: (r) => <GlobalBadge tone="info">{r.placement}</GlobalBadge>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <GlobalBadge tone={r.isActive ? 'success' : 'warning'}>
                  {r.isActive ? 'Active' : 'Hidden'}
                </GlobalBadge>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (r) => (
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <GlobalButton
                    variant="outline"
                    size="sm"
                    iconOnly
                    onClick={() => openEdit(r)}
                  >
                    <Pencil size={14} />
                  </GlobalButton>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    iconOnly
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

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Banner' : 'Add Banner'}
        size="lg"
      >
        <form onSubmit={(e) => void handleSave(e)} className="auth-form">
          <div className="form-row">
            <GlobalSelect
              label="Placement"
              value={form.placement}
              onChange={(e) =>
                setForm({
                  ...form,
                  placement: e.target.value as BannerPlacement,
                })
              }
              options={PLACEMENT_OPTIONS}
            />
            <GlobalInput
              type="number"
              label="Sort Order"
              value={String(form.sortOrder)}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
              }
            />
          </div>
          <GlobalInput
            label="Eyebrow Label"
            required
            value={form.eyebrow}
            onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
          />
          <div className="form-row">
            <GlobalInput
              label="Headline"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <GlobalInput
              label="Bold Highlight Word(s)"
              value={form.highlight}
              onChange={(e) => setForm({ ...form, highlight: e.target.value })}
            />
          </div>
          <GlobalTextarea
            label="Subtitle"
            required
            rows={2}
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          />
          <GlobalInput
            label="Image URL (e.g., /images/products/sl-101.jpg)"
            required
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
          <div className="form-row">
            <GlobalInput
              label="Primary CTA Label"
              required
              value={form.ctaLabel}
              onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
            />
            <GlobalInput
              label="Primary CTA Link"
              value={form.ctaLink}
              onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
            />
          </div>
          <GlobalCheckbox
            label="Active (visible on storefront)"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <GlobalButton variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </GlobalButton>
            <GlobalButton type="submit" variant="primary" loading={saving}>
              Save Banner
            </GlobalButton>
          </div>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Banner?"
        description={`Delete "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete"
        variant="danger"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void deleteAdminBannerApi(deleteTarget.id)
            .then(() => {
              showToast('Banner deleted');
              setDeleteTarget(null);
              return load();
            })
            .catch(() => showToast('Failed to delete banner'));
        }}
      />
    </>
  );
}
