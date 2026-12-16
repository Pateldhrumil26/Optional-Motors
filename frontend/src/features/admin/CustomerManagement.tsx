import { Ban, CheckCircle, Eye } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalModal,
  GlobalPagination,
  GlobalSelect,
  GlobalTable,
  Spinner,
  type TableColumn,
} from '@/components/ui';
import {
  fetchAdminCustomerDetailApi,
  fetchAdminCustomersApi,
  updateAdminCustomerStatusApi,
} from '@/services/admin.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import type { AdminCustomerDetail, AdminCustomerSummary } from '@/types';
import { formatCurrency } from '@/utils/format';

export function CustomerManagement() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [customers, setCustomers] = useState<AdminCustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [customerDetail, setCustomerDetail] =
    useState<AdminCustomerDetail | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminCustomersApi({
        page,
        limit: 10,
        q: search.trim() || undefined,
        status: statusFilter,
        sortBy,
        sortOrder,
      });
      setCustomers(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotalCount(res.pagination.total);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load customers',
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, sortBy, sortOrder, showToast]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const handleOpenDetail = async (customerId: string) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setCustomerDetail(null);
    try {
      const res = await fetchAdminCustomerDetailApi(customerId);
      setCustomerDetail(res);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to load customer details',
      );
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleStatus = async (customer: AdminCustomerSummary) => {
    const nextStatus =
      customer.accountStatus === 'active' ? 'blocked' : 'active';
    setUpdatingId(customer.id);
    try {
      await updateAdminCustomerStatusApi(customer.id, nextStatus);
      showToast(
        `Customer ${customer.name} ${nextStatus === 'blocked' ? 'blocked' : 'unblocked'}`,
      );
      await loadCustomers();
      if (customerDetail?.customer.id === customer.id) {
        const refreshed = await fetchAdminCustomerDetailApi(customer.id);
        setCustomerDetail(refreshed);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update customer status',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: TableColumn<AdminCustomerSummary>[] = [
    {
      key: 'id',
      header: 'Customer ID',
      render: (r) => (
        <code style={{ fontSize: '0.78rem' }}>{r.id.slice(-8).toUpperCase()}</code>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: (r) => <strong>{r.name}</strong>,
    },
    {
      key: 'email',
      header: 'Email',
      render: (r) => r.email,
    },
    {
      key: 'phone',
      header: 'Mobile',
      render: (r) => r.phone || '—',
    },
    {
      key: 'createdAt',
      header: 'Registration Date',
      render: (r) =>
        r.createdAt
          ? new Date(r.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '—',
    },
    {
      key: 'totalOrders',
      header: 'Total Orders',
      render: (r) => r.totalOrders,
    },
    {
      key: 'totalSpent',
      header: 'Total Spent',
      render: (r) => <strong>{formatCurrency(r.totalSpent || 0)}</strong>,
    },
    {
      key: 'accountStatus',
      header: 'Account Status',
      render: (r) => (
        <GlobalBadge
          tone={r.accountStatus === 'active' ? 'success' : 'danger'}
        >
          {r.accountStatus === 'active' ? 'Active' : 'Blocked'}
        </GlobalBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
          <GlobalButton
            variant="outline"
            size="sm"
            onClick={() => handleOpenDetail(r.id)}
          >
            <Eye size={13} /> Details
          </GlobalButton>
          <GlobalButton
            variant={r.accountStatus === 'active' ? 'danger' : 'success'}
            size="sm"
            loading={updatingId === r.id}
            onClick={() => handleToggleStatus(r)}
          >
            {r.accountStatus === 'active' ? (
              <>
                <Ban size={13} /> Block
              </>
            ) : (
              <>
                <CheckCircle size={13} /> Unblock
              </>
            )}
          </GlobalButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>Customer Management</h1>
          <p>
            All registered customers ({totalCount} total) synced live from MongoDB.
          </p>
        </div>
      </div>

      <GlobalCard variant="basic" padding="md">
        <div className="toolbar-grid" style={{ marginBottom: '1rem' }}>
          <div className="toolbar-field">
            <GlobalInput
              id="custSearch"
              label="Search Customers"
              placeholder="Search by name, email, or mobile..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ minWidth: '160px' }}>
            <GlobalSelect
              id="custStatusFilter"
              label="Account Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'blocked', label: 'Blocked' },
              ]}
            />
          </div>
          <div style={{ minWidth: '170px' }}>
            <GlobalSelect
              id="custSortBy"
              label="Sort By"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={[
                { value: 'createdAt', label: 'Registration Date' },
                { value: 'name', label: 'Name' },
                { value: 'totalOrders', label: 'Total Orders' },
                { value: 'totalSpent', label: 'Total Spent' },
              ]}
            />
          </div>
          <div style={{ minWidth: '140px' }}>
            <GlobalSelect
              id="custSortOrder"
              label="Order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              options={[
                { value: 'desc', label: 'Descending' },
                { value: 'asc', label: 'Ascending' },
              ]}
            />
          </div>
        </div>

        <GlobalTable
          columns={columns}
          data={customers}
          searchable={false}
          loading={loading}
          emptyMessage="No customers found. Try adjusting your search or filter criteria."
        />

        {totalPages > 1 && (
          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <GlobalPagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </GlobalCard>

      <GlobalModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={
          customerDetail
            ? `Customer: ${customerDetail.customer.name}`
            : 'Customer Details'
        }
        size="lg"
      >
        {detailLoading || !customerDetail ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
            <Spinner size={32} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="auth-row-between">
              <div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  ID: <code>{customerDetail.customer.id}</code>
                </p>
                <p>
                  {customerDetail.customer.email} •{' '}
                  {customerDetail.customer.phone || 'No mobile'}
                </p>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Registered:{' '}
                  {customerDetail.customer.createdAt
                    ? new Date(customerDetail.customer.createdAt).toLocaleString(
                        'en-IN',
                      )
                    : '—'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <GlobalBadge
                  tone={
                    customerDetail.customer.accountStatus === 'active'
                      ? 'success'
                      : 'danger'
                  }
                >
                  {customerDetail.customer.accountStatus === 'active'
                    ? 'Active'
                    : 'Blocked'}
                </GlobalBadge>
                <GlobalButton
                  variant={
                    customerDetail.customer.accountStatus === 'active'
                      ? 'danger'
                      : 'success'
                  }
                  size="sm"
                  loading={updatingId === customerDetail.customer.id}
                  onClick={() => handleToggleStatus(customerDetail.customer)}
                >
                  {customerDetail.customer.accountStatus === 'active'
                    ? 'Block Customer'
                    : 'Unblock Customer'}
                </GlobalButton>
              </div>
            </div>

            <div className="kpi-grid">
              <GlobalCard variant="stats" padding="md">
                <div className="kpi-card-label">Total Orders</div>
                <div className="kpi-card-value">
                  {customerDetail.customer.totalOrders}
                </div>
              </GlobalCard>
              <GlobalCard variant="stats" padding="md">
                <div className="kpi-card-label">Total Spent</div>
                <div className="kpi-card-value">
                  {formatCurrency(customerDetail.customer.totalSpent)}
                </div>
              </GlobalCard>
              <GlobalCard variant="stats" padding="md">
                <div className="kpi-card-label">Saved Addresses</div>
                <div className="kpi-card-value">
                  {customerDetail.addresses.length}
                </div>
              </GlobalCard>
            </div>

            <div>
              <h4 style={{ marginBottom: '0.5rem' }}>
                Order &amp; Purchase History ({customerDetail.orders.length})
              </h4>
              {customerDetail.orders.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>
                  This customer has not placed any orders yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {customerDetail.orders.map((ord) => (
                    <div
                      key={ord.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem 1rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--bg-secondary)',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <div>
                        <strong>{ord.orderNumber}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {ord.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {ord.createdAt
                            ? new Date(ord.createdAt).toLocaleString('en-IN')
                            : '—'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <GlobalBadge tone="info">{ord.orderStatus}</GlobalBadge>
                        <GlobalBadge
                          tone={
                            ord.paymentStatus === 'Paid' ? 'success' : 'warning'
                          }
                        >
                          {ord.paymentMethod} • {ord.paymentStatus}
                        </GlobalBadge>
                        <strong>{formatCurrency(ord.total)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </GlobalModal>
    </>
  );
}
