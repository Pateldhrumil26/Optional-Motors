import DOMPurify from 'dompurify';
import {
  CheckCircle2,
  Eye,
  FileText,
  History,
  Pencil,
  Plus,
  Scale,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ActionMenu,
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalModal,
  GlobalPageHeader,
  GlobalSelect,
  GlobalTable,
  GlobalTextarea,
  PageSkeleton,
  type TableColumn,
} from '@/components/ui';
import {
  createLegalPageApi,
  deleteLegalPageApi,
  fetchAdminLegalPagesApi,
  fetchLegalAcceptancesApi,
  toggleLegalStatusApi,
  updateLegalPageApi,
  type LegalAcceptanceItem,
  type LegalPageItem,
  type LegalPageStatus,
} from '@/services/legal.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { formatCurrency } from '@/utils/format';

function htmlToPlainText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&rarr;/g, '→')
    .replace(/&bull;/g, '•')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function formatDateInput(iso?: string): string {
  if (!iso) return new Date().toISOString().slice(0, 10);
  return iso.slice(0, 10);
}

export function LegalManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);
  const [activeTab, setActiveTab] = useState<'policies' | 'acceptances'>(
    'policies',
  );
  const [pages, setPages] = useState<LegalPageItem[]>([]);
  const [acceptances, setAcceptances] = useState<LegalAcceptanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editingPage, setEditingPage] = useState<LegalPageItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewPage, setPreviewPage] = useState<{
    title: string;
    version: number;
    effectiveDate: string;
    content: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LegalPageItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<LegalPageStatus>('draft');
  const [isActive, setIsActive] = useState(true);
  const [isMandatoryCheckout, setIsMandatoryCheckout] = useState(false);
  const [effectiveDate, setEffectiveDate] = useState(formatDateInput());
  const [sortOrder, setSortOrder] = useState(10);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [policyList, acceptanceData] = await Promise.all([
        fetchAdminLegalPagesApi({ search, status: statusFilter }),
        fetchLegalAcceptancesApi(1, 50),
      ]);
      setPages(policyList);
      setAcceptances(acceptanceData.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load legal policies.',
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingPage(null);
    setTitle('');
    setSlug('');
    setContent('');
    setStatus('draft');
    setIsActive(true);
    setIsMandatoryCheckout(false);
    setEffectiveDate(formatDateInput());
    setSortOrder(pages.length + 1);
    setModalOpen(true);
  };

  const openEditModal = (page: LegalPageItem) => {
    setEditingPage(page);
    setTitle(page.title);
    setSlug(page.slug);
    setContent(htmlToPlainText(page.content));
    setStatus(page.status);
    setIsActive(page.isActive);
    setIsMandatoryCheckout(page.isMandatoryCheckout);
    setEffectiveDate(formatDateInput(page.effectiveDate));
    setSortOrder(page.sortOrder ?? 10);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent, saveStatus?: LegalPageStatus) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Title and policy content are required.');
      return;
    }
    setSaving(true);
    const targetStatus = saveStatus || status;
    try {
      if (editingPage) {
        await updateLegalPageApi(editingPage.id, {
          title: title.trim(),
          slug: slug.trim() || undefined,
          content,
          status: targetStatus,
          isActive,
          effectiveDate,
          isMandatoryCheckout,
          sortOrder,
          bumpVersion: true,
        });
        showToast('Policy updated (version preserved in history)');
      } else {
        await createLegalPageApi({
          title: title.trim(),
          slug: slug.trim() || undefined,
          content,
          status: targetStatus,
          isActive,
          effectiveDate,
          isMandatoryCheckout,
          sortOrder,
        });
        showToast('Legal policy created');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save policy.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (page: LegalPageItem) => {
    const nextStatus: LegalPageStatus =
      page.status === 'published' ? 'draft' : 'published';
    try {
      await toggleLegalStatusApi(page.id, { status: nextStatus });
      showToast(`${page.title} marked as ${nextStatus}`);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleToggleActive = async (page: LegalPageItem) => {
    try {
      await toggleLegalStatusApi(page.id, { isActive: !page.isActive });
      showToast(
        `${page.title} ${!page.isActive ? 'activated' : 'deactivated'}`,
      );
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to toggle policy');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteLegalPageApi(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete policy');
    }
  };

  const publishedCount = pages.filter(
    (p) => p.status === 'published' && p.isActive,
  ).length;
  const draftCount = pages.filter((p) => p.status === 'draft').length;

  const policyColumns: TableColumn<LegalPageItem>[] = [
    {
      key: 'title',
      header: 'Policy Title',
      render: (row) => (
        <div>
          <strong>{row.title}</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            /{row.slug}
            {row.isMandatoryCheckout ? ' · Mandatory at Checkout' : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'version',
      header: 'Version',
      render: (row) => <GlobalBadge tone="info">v{row.version}</GlobalBadge>,
    },
    {
      key: 'effectiveDate',
      header: 'Effective Date',
      render: (row) =>
        new Date(row.effectiveDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <GlobalBadge tone={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Disabled'}
        </GlobalBadge>
      ),
    },
    {
      key: 'updated_at',
      header: 'Last Updated',
      render: (row) =>
        row.updated_at
          ? new Date(row.updated_at).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <ActionMenu
          items={[
            {
              label: 'Preview',
              icon: <Eye size={14} />,
              onClick: () =>
                setPreviewPage({
                  title: row.title,
                  version: row.version,
                  effectiveDate: row.effectiveDate,
                  content: row.content,
                }),
            },
            {
              label: 'Edit',
              icon: <Pencil size={14} />,
              onClick: () => openEditModal(row),
            },
            {
              label: row.isActive ? 'Disable' : 'Enable',
              icon: <CheckCircle2 size={14} />,
              onClick: () => void handleToggleActive(row),
            },
            {
              label: 'Delete',
              icon: <Trash2 size={14} />,
              tone: 'danger',
              onClick: () => setDeleteTarget(row),
            },
          ]}
        />
      ),
    },
  ];

  const acceptanceColumns: TableColumn<LegalAcceptanceItem>[] = [
    {
      key: 'order',
      header: 'Order #',
      render: (row) => (
        <div>
          <strong>{row.order?.orderNumber || '—'}</strong>
          {typeof row.order?.total === 'number' && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {formatCurrency(row.order.total)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'user',
      header: 'Customer',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 500 }}>{row.user?.name || 'Customer'}</div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {row.user?.email || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'title',
      header: 'Policy Accepted',
      render: (row) => row.title,
    },
    {
      key: 'version',
      header: 'Accepted Version',
      render: (row) => <GlobalBadge tone="info">v{row.version}</GlobalBadge>,
    },
    {
      key: 'acceptedAt',
      header: 'Accepted At',
      render: (row) => new Date(row.acceptedAt).toLocaleString('en-IN'),
    },
  ];

  if (loading && pages.length === 0) {
    return <PageSkeleton variant="table" />;
  }

  return (
    <>
      <GlobalPageHeader
        title="Terms & Conditions"
        actions={
          <GlobalButton variant="primary" size="sm" onClick={openCreateModal}>
            <Plus size={15} /> Add Condition
          </GlobalButton>
        }
      />

      {error && (
        <div style={{ marginBottom: '1rem' }}>
          <GlobalAlert tone="danger">{error}</GlobalAlert>
        </div>
      )}

      <div className="om-stat-grid" style={{ marginBottom: '1.25rem' }}>
        <GlobalCard variant="info" padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Policies</span>
            <Scale size={18} style={{ color: 'var(--accent)' }} />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {pages.length}
          </div>
        </GlobalCard>
        <GlobalCard variant="info" padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Published &amp; Active</span>
            <CheckCircle2 size={18} style={{ color: '#22c55e' }} />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {publishedCount}
          </div>
        </GlobalCard>
        <GlobalCard variant="info" padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Drafts</span>
            <FileText size={18} style={{ color: '#f59e0b' }} />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {draftCount}
          </div>
        </GlobalCard>
        <GlobalCard variant="info" padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Checkout Acceptances</span>
            <History size={18} style={{ color: '#3b82f6' }} />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {acceptances.length}
          </div>
        </GlobalCard>
      </div>

        <GlobalCard variant="basic" padding="md">
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              flexWrap: 'wrap',
              marginBottom: '1rem',
              alignItems: 'flex-end',
            }}
          >
            <div style={{ flex: 1, minWidth: '220px' }}>
              <GlobalInput
                id="legalSearch"
                label="Search Conditions"
                placeholder="Search by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div style={{ minWidth: '170px' }}>
              <GlobalSelect
                id="legalStatusFilter"
                label="Filter Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Conditions' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Disabled' },
                ]}
              />
            </div>
          </div>

          <GlobalTable
            columns={policyColumns}
            data={pages}
            loading={loading}
            searchable={false}
            emptyMessage="No terms or conditions found."
          />
        </GlobalCard>

      {/* Create / Edit Modal */}
      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingPage
            ? `Edit Condition — ${editingPage.title}`
            : 'Add Terms & Condition'
        }
        size="lg"
      >
        <form
          onSubmit={(e) => void handleSave(e)}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <GlobalInput
            id="legalTitle"
            label="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Introduction"
          />

          <GlobalTextarea
            id="legalDescription"
            label="Description"
            required
            rows={7}
            placeholder="Enter condition description..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem' }}>
            <GlobalButton
              type="button"
              variant="secondary"
              onClick={() =>
                setPreviewPage({
                  title: title || 'Policy Preview',
                  version: editingPage ? editingPage.version + 1 : 1,
                  effectiveDate,
                  content,
                })
              }
            >
              <Eye size={14} /> Preview
            </GlobalButton>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <GlobalButton
                type="button"
                variant="secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </GlobalButton>
              <GlobalButton
                type="button"
                variant="primary"
                loading={saving}
                onClick={(e) => void handleSave(e as unknown as FormEvent, 'published')}
              >
                {editingPage ? 'Save Changes' : 'Add Condition'}
              </GlobalButton>
            </div>
          </div>
        </form>
      </GlobalModal>

      {/* Preview Modal */}
      <GlobalModal
        open={Boolean(previewPage)}
        onClose={() => setPreviewPage(null)}
        title={previewPage ? `${previewPage.title} (v${previewPage.version})` : 'Preview'}
        size="lg"
      >
        {previewPage && (
          <div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Effective Date:{' '}
              {new Date(previewPage.effectiveDate).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </p>
            <div
              className="om-legal-prose"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(previewPage.content),
              }}
            />
          </div>
        )}
      </GlobalModal>

      {/* Delete Confirmation */}
      <GlobalModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Legal Policy"
        size="sm"
      >
        {deleteTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p>
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>?
              Existing customer order acceptance records will remain preserved.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <GlobalButton variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </GlobalButton>
              <GlobalButton variant="primary" onClick={() => void handleDelete()}>
                Delete Policy
              </GlobalButton>
            </div>
          </div>
        )}
      </GlobalModal>
    </>
  );
}
