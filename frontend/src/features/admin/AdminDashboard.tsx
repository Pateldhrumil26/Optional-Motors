import { Link, useNavigate } from '@tanstack/react-router';
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Users,
  XCircle,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import {
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalTable,
  Skeleton,
  type TableColumn,
} from '@/components/ui';
import { fetchAdminDashboardApi } from '@/services/admin.service';
import type { AdminDashboardData, CreatedOrder } from '@/types';
import { formatCurrency } from '@/utils/format';

function StatTile({
  icon,
  iconBg,
  value,
  label,
  onClick,
}: {
  icon: ReactNode;
  iconBg: string;
  value: string;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className="om-stat-tile"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="om-stat-tile-icon" style={{ backgroundColor: iconBg }}>
        {icon}
      </div>
      <div className="om-stat-tile-value">{value}</div>
      <div className="om-stat-tile-label">{label}</div>
    </button>
  );
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminDashboardApi();
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dashboard data',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const recentColumns: TableColumn<CreatedOrder>[] = [
    {
      key: 'orderNumber',
      header: 'Order ID',
      render: (r) => <strong>{r.orderNumber}</strong>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.customer.name}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {r.customer.email}
          </div>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Amount',
      render: (r) => <strong>{formatCurrency(r.total)}</strong>,
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (r) => (
        <GlobalBadge
          tone={
            r.paymentStatus === 'Paid'
              ? 'success'
              : r.paymentStatus === 'Failed'
                ? 'danger'
                : 'warning'
          }
        >
          {r.paymentMethod} • {r.paymentStatus}
        </GlobalBadge>
      ),
    },
    {
      key: 'orderStatus',
      header: 'Status',
      render: (r) => (
        <GlobalBadge
          tone={
            r.orderStatus === 'Delivered'
              ? 'success'
              : r.orderStatus === 'Cancelled' || r.orderStatus === 'Returned'
                ? 'danger'
                : 'info'
          }
        >
          {r.orderStatus}
        </GlobalBadge>
      ),
    },
  ];

  if (loading) {
    return (
      <>
        <div className="portal-page-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Loading real-time store metrics...</p>
          </div>
        </div>
        <div className="om-stat-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} height="118px" />
          ))}
        </div>
        <Skeleton height="260px" />
      </>
    );
  }

  if (error || !data) {
    return (
      <GlobalAlert tone="danger" title="Dashboard Unavailable">
        {error || 'Could not load dashboard metrics'}
      </GlobalAlert>
    );
  }

  const { stats, charts, recentOrders } = data;
  const maxSales = Math.max(1, ...charts.monthlySales.map((m) => m.revenue));
  const maxOrders = Math.max(1, ...charts.monthlySales.map((m) => m.orders));
  const maxCustomers = Math.max(
    1,
    ...charts.monthlyCustomers.map((m) => m.count),
  );

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Live store analytics, customer registrations, and order pipeline.</p>
        </div>
        <GlobalButton variant="outline" size="sm" onClick={loadDashboard}>
          <RefreshCw size={14} /> Refresh
        </GlobalButton>
      </div>

      {/* System Administration Hero Banner */}
      <div className="om-admin-hero-banner">
        <div className="om-admin-hero-icon">
          <ShieldCheck size={28} color="#FF5A1F" />
        </div>
        <div>
          <div className="om-admin-hero-title">
            Optional Motors System Administration
          </div>
          <div className="om-admin-hero-sub">
            Real-time MongoDB storefront telemetry, order fulfillment &amp;
            customer management.
          </div>
        </div>
      </div>

      {/* Platform Statistics (ScanX StatTile Grid) */}
      <div>
        <h2
          style={{
            margin: '0 0 12px',
            fontSize: '1rem',
            fontWeight: 700,
            letterSpacing: '0.02em',
          }}
        >
          Platform Statistics
        </h2>
        <div className="om-stat-grid">
          <StatTile
            icon={<IndianRupee size={20} color="#ff5a1f" />}
            iconBg="rgba(255, 90, 31, 0.14)"
            value={formatCurrency(stats.totalSalesRevenue)}
            label="Total Sales Revenue"
            onClick={() => void navigate({ to: '/admin/orders' })}
          />
          <StatTile
            icon={<Users size={20} color="#ff5a1f" />}
            iconBg="rgba(255, 90, 31, 0.14)"
            value={String(stats.totalCustomers)}
            label="Registered Customers"
            onClick={() => void navigate({ to: '/admin/users' })}
          />
          <StatTile
            icon={<Package size={20} color="#3b82f6" />}
            iconBg="rgba(59, 130, 246, 0.14)"
            value={String(stats.totalProducts)}
            label="Total Products"
            onClick={() => void navigate({ to: '/admin/products' })}
          />
          <StatTile
            icon={<ShoppingBag size={20} color="#a855f7" />}
            iconBg="rgba(168, 85, 247, 0.14)"
            value={String(stats.totalOrders)}
            label="Total Orders"
            onClick={() => void navigate({ to: '/admin/orders' })}
          />
          <StatTile
            icon={<Clock size={20} color="#f59e0b" />}
            iconBg="rgba(245, 158, 11, 0.14)"
            value={String(stats.pendingOrders + stats.processingOrders)}
            label={`Pending (${stats.pendingOrders}) / Processing (${stats.processingOrders})`}
            onClick={() => void navigate({ to: '/admin/orders' })}
          />
          <StatTile
            icon={<Truck size={20} color="#0ea5e9" />}
            iconBg="rgba(14, 165, 233, 0.14)"
            value={String(stats.shippedOrders)}
            label="Shipped Orders"
            onClick={() => void navigate({ to: '/admin/orders' })}
          />
          <StatTile
            icon={<CheckCircle2 size={20} color="#10b981" />}
            iconBg="rgba(16, 185, 129, 0.14)"
            value={String(stats.deliveredOrders)}
            label="Delivered Orders"
            onClick={() => void navigate({ to: '/admin/orders' })}
          />
          <StatTile
            icon={<XCircle size={20} color="#ef4444" />}
            iconBg="rgba(239, 68, 68, 0.14)"
            value={String(stats.cancelledOrders)}
            label="Cancelled / Returned"
            onClick={() => void navigate({ to: '/admin/orders' })}
          />
        </div>
      </div>

      <div className="charts-grid">
        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.5rem' }}>Monthly Sales Revenue</h3>
          <div className="bar-chart">
            {charts.monthlySales.map((m) => (
              <div key={m.month} className="bar-col">
                <span className="bar-value">
                  {m.revenue >= 1000
                    ? `₹${(m.revenue / 1000).toFixed(1)}k`
                    : `₹${m.revenue}`}
                </span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      height: `${Math.max(4, Math.round((m.revenue / maxSales) * 100))}%`,
                    }}
                  />
                </div>
                <span className="bar-label">{m.label}</span>
              </div>
            ))}
          </div>
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.5rem' }}>Monthly Orders</h3>
          <div className="bar-chart">
            {charts.monthlySales.map((m) => (
              <div key={m.month} className="bar-col">
                <span className="bar-value">{m.orders}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      height: `${Math.max(4, Math.round((m.orders / maxOrders) * 100))}%`,
                    }}
                  />
                </div>
                <span className="bar-label">{m.label}</span>
              </div>
            ))}
          </div>
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.5rem' }}>New Customer Registrations</h3>
          <div className="bar-chart">
            {charts.monthlyCustomers.map((m) => (
              <div key={m.month} className="bar-col">
                <span className="bar-value">{m.count}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      height: `${Math.max(4, Math.round((m.count / maxCustomers) * 100))}%`,
                    }}
                  />
                </div>
                <span className="bar-label">{m.label}</span>
              </div>
            ))}
          </div>
        </GlobalCard>

        <GlobalCard variant="basic" padding="md">
          <h3 style={{ marginBottom: '0.75rem' }}>Best-Selling Products</h3>
          {charts.bestSellingProducts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '1rem 0' }}>
              No completed product sales recorded yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {charts.bestSellingProducts.map((prod, idx) => (
                <div
                  key={prod.productId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.6rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>
                      #{idx + 1} {prod.name}
                    </strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {prod.totalQty} units sold
                    </div>
                  </div>
                  <strong>{formatCurrency(prod.totalRevenue)}</strong>
                </div>
              ))}
            </div>
          )}
        </GlobalCard>
      </div>

      <GlobalCard variant="basic" padding="md">
        <div className="auth-row-between" style={{ marginBottom: '0.75rem' }}>
          <h3>Recent Orders</h3>
          <Link to="/admin/orders">
            <GlobalButton variant="outline" size="sm">
              View All Orders
            </GlobalButton>
          </Link>
        </div>
        <GlobalTable
          columns={recentColumns}
          data={recentOrders}
          searchable={false}
          emptyMessage="No recent orders yet. New customer purchases will appear here."
        />
      </GlobalCard>
    </>
  );
}
