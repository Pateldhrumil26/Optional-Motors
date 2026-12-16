import { Eye, Mail, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  ActionMenu,
  GlobalButton,
  GlobalCard,
  GlobalConfirmModal,
  GlobalInput,
  GlobalModal,
  GlobalPageHeader,
  GlobalTable,
  type TableColumn,
} from '@/components/ui';
import {
  deleteAdminContactApi,
  fetchAdminContactsApi,
  type ContactMessageItem,
} from '@/services/admin.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function ContactMessages() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewTarget, setViewTarget] = useState<ContactMessageItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAdminContactsApi(search);
      setMessages(list);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load contact messages',
      );
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    const t = setTimeout(() => void loadMessages(), 200);
    return () => clearTimeout(t);
  }, [loadMessages]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminContactApi(deleteTarget.id);
      showToast('Contact message deleted');
      setDeleteTarget(null);
      await loadMessages();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete message');
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<ContactMessageItem>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.name}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {r.email}
            {r.mobile ? ` · ${r.mobile}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'message',
      header: 'Message',
      render: (r) => (
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          {r.message.length > 85 ? `${r.message.slice(0, 85)}...` : r.message}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      sortable: true,
      render: (r) =>
        new Date(r.createdAt).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <ActionMenu
          items={[
            {
              label: 'View Message',
              icon: <Eye size={14} />,
              onClick: () => setViewTarget(r),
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <GlobalPageHeader
        title="Contact Messages"
        subtitle={`Inquiries submitted via the storefront Contact Optional Motors form (${messages.length} total).`}
      />

      <GlobalCard variant="basic" padding="md">
        <div style={{ maxWidth: '380px', marginBottom: '1rem' }}>
          <GlobalInput
            type="search"
            label="Search Contacts"
            placeholder="Search by name, email, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>

        <GlobalTable
          columns={columns}
          data={messages}
          searchable={false}
          loading={loading}
          emptyMessage="No contact form submissions yet."
        />
      </GlobalCard>

      <GlobalModal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget ? `Message from ${viewTarget.name}` : 'Message'}
        size="md"
      >
        {viewTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <a
                  href={`mailto:${viewTarget.email}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    color: 'var(--accent)',
                    fontWeight: 600,
                  }}
                >
                  <Mail size={15} /> {viewTarget.email}
                </a>
                {viewTarget.mobile && (
                  <a
                    href={`tel:${viewTarget.mobile}`}
                    style={{
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                    }}
                  >
                    {viewTarget.mobile}
                  </a>
                )}
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {new Date(viewTarget.createdAt).toLocaleString('en-IN')}
              </span>
            </div>
            <div
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-secondary)',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
              }}
            >
              {viewTarget.message}
            </div>
          </div>
        )}
      </GlobalModal>

      <GlobalConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Delete Contact Message"
        description={`Delete inquiry from "${deleteTarget?.name}" (${deleteTarget?.email})?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
