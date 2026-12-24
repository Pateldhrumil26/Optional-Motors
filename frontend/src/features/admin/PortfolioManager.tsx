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
  createAdminProjectApi,
  deleteAdminProjectApi,
  fetchAdminProjectsApi,
  updateAdminProjectApi,
  type ProjectItem,
  type ProjectSector,
} from '@/services/cms.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const SECTOR_OPTIONS = [
  { value: 'Hospitality', label: 'Hospitality' },
  { value: 'Commercial', label: 'Commercial' },
  { value: 'Residential', label: 'Residential' },
];

const INITIAL_FORM = {
  title: '',
  sector: 'Hospitality' as ProjectSector,
  location: '',
  client: '',
  description: '',
  image: '/images/products/sl-101.jpg',
  featured: true,
  sortOrder: 1,
  isActive: true,
};

export function PortfolioManager() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminProjectsApi());
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load projects');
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

  const openEdit = (p: ProjectItem) => {
    setEditing(p);
    setForm({
      title: p.title,
      sector: p.sector,
      location: p.location,
      client: p.client || '',
      description: p.description,
      image: p.image,
      featured: p.featured,
      sortOrder: p.sortOrder,
      isActive: p.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateAdminProjectApi(editing.id, form);
        showToast('Project updated');
      } else {
        await createAdminProjectApi(form);
        showToast('Project created');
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
        title="Portfolio Projects CMS"
        subtitle="Manage Hospitality, Commercial, and Residential lighting installations displayed on /portfolio."
        actions={
          <GlobalButton
            variant="primary"
            leftIcon={<Plus size={15} />}
            onClick={openCreate}
          >
            Add Project
          </GlobalButton>
        }
      />

      <GlobalCard variant="basic" padding="none">
        <GlobalTable
          loading={loading}
          data={items}
          rowKey={(r) => r.id}
          columns={[
            {
              key: 'title',
              header: 'Project',
              render: (r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img
                    src={r.image}
                    alt={r.title}
                    style={{ width: 52, height: 40, objectFit: 'cover', borderRadius: 4 }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {r.location}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'sector',
              header: 'Sector',
              render: (r) => <GlobalBadge tone="accent">{r.sector}</GlobalBadge>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <GlobalBadge tone={r.isActive ? 'success' : 'neutral'}>
                  {r.isActive ? 'Published' : 'Hidden'}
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
                    onClick={() => openEdit(r)}
                    leftIcon={<Pencil size={13} />}
                  >
                    Edit
                  </GlobalButton>
                  <GlobalButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(r)}
                    leftIcon={<Trash2 size={13} />}
                  >
                    Delete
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
        title={editing ? 'Edit Project' : 'Add Portfolio Project'}
      >
        <form onSubmit={(e) => void handleSave(e)} className="auth-form">
          <GlobalInput
            label="Project Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="form-row">
            <GlobalSelect
              label="Sector"
              value={form.sector}
              onChange={(e) =>
                setForm({ ...form, sector: e.target.value as ProjectSector })
              }
              options={SECTOR_OPTIONS}
            />
            <GlobalInput
              label="Location"
              required
              placeholder="e.g., Mumbai, Maharashtra"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className="form-row">
            <GlobalInput
              label="Client (optional)"
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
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
            label="Image URL"
            required
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
          <GlobalTextarea
            label="Project Description"
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <GlobalCheckbox
              id="projFeatured"
              label="Featured"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <GlobalCheckbox
              id="projActive"
              label="Published"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
          </div>
          <GlobalButton type="submit" variant="primary" loading={saving} fullWidth>
            {editing ? 'Update Project' : 'Create Project'}
          </GlobalButton>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteAdminProjectApi(deleteTarget.id);
          showToast('Project deleted');
          setDeleteTarget(null);
          await load();
        }}
        title="Delete Project"
        description={`Delete "${deleteTarget?.title}" from portfolio?`}
        confirmLabel="Delete"
      />
    </>
  );
}
