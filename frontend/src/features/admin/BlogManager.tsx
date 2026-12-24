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
  createAdminBlogApi,
  deleteAdminBlogApi,
  fetchAdminBlogsApi,
  updateAdminBlogApi,
  type BlogPostItem,
} from '@/services/cms.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const INITIAL_FORM = {
  title: '',
  category: 'Lighting Guide',
  excerpt: '',
  content: '',
  coverImage: '/images/products/sl-101.jpg',
  author: 'Saturn Light Studio',
  status: 'published' as 'draft' | 'published',
  featured: true,
};

export function BlogManager() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [items, setItems] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPostItem | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BlogPostItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchAdminBlogsApi());
    } catch {
      showToast('Failed to load blog articles');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateAdminBlogApi(editing.id, form);
        showToast('Article updated');
      } else {
        await createAdminBlogApi(form);
        showToast('Article published');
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
        title="Blogs & Lighting Guides CMS"
        subtitle="Publish editorial design guides and architectural articles displayed on the homepage and /blogs."
        actions={
          <GlobalButton
            variant="primary"
            size="sm"
            onClick={() => {
              setEditing(null);
              setForm(INITIAL_FORM);
              setModalOpen(true);
            }}
          >
            <Plus size={15} /> New Article
          </GlobalButton>
        }
      />

      <GlobalCard variant="basic" padding="md">
        <GlobalTable
          loading={loading}
          data={items}
          columns={[
            {
              key: 'title',
              header: 'Article',
              render: (r) => (
                <div>
                  <strong>{r.title}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    /blogs/{r.slug}
                  </div>
                </div>
              ),
            },
            { key: 'category', header: 'Category' },
            {
              key: 'status',
              header: 'Status',
              render: (r) => (
                <GlobalBadge tone={r.status === 'published' ? 'success' : 'warning'}>
                  {r.status}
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
                    onClick={() => {
                      setEditing(r);
                      setForm({
                        title: r.title,
                        category: r.category,
                        excerpt: r.excerpt,
                        content: r.content,
                        coverImage: r.coverImage,
                        author: r.author,
                        status: r.status,
                        featured: r.featured,
                      });
                      setModalOpen(true);
                    }}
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
        title={editing ? 'Edit Article' : 'New Lighting Guide'}
        size="lg"
      >
        <form onSubmit={(e) => void handleSave(e)} className="auth-form">
          <GlobalInput
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="form-row">
            <GlobalInput
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <GlobalSelect
              label="Status"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as 'draft' | 'published',
                })
              }
              options={[
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
          </div>
          <GlobalInput
            label="Cover Image URL"
            value={form.coverImage}
            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
          />
          <GlobalTextarea
            label="Short Excerpt"
            required
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          />
          <GlobalTextarea
            label="Full Content (HTML supported)"
            required
            rows={6}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <GlobalCheckbox
            label="Feature on homepage"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <GlobalButton variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </GlobalButton>
            <GlobalButton type="submit" variant="primary" loading={saving}>
              Save Article
            </GlobalButton>
          </div>
        </form>
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Article?"
        description={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        variant="danger"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void deleteAdminBlogApi(deleteTarget.id)
            .then(() => {
              showToast('Article deleted');
              setDeleteTarget(null);
              return load();
            })
            .catch(() => showToast('Delete failed'));
        }}
      />
    </>
  );
}
