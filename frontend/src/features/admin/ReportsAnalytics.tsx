import {
  Car,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  MapPin,
  Package,
  Printer,
  RotateCcw,
  ShoppingBag,
  Star,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EmptyState,
  GlobalAlert,
  GlobalBadge,
  GlobalButton,
  GlobalCard,
  GlobalInput,
  GlobalModal,
  GlobalPageHeader,
  GlobalSelect,
  GlobalTable,
  GlobalTabs,
  Skeleton,
  Spinner,
  type TableColumn,
} from '@/components/ui';
import {
  fetchCategoryReportApi,
  fetchCustomerOrderHistoryApi,
  fetchCustomerReportApi,
  fetchLocationReportApi,
  fetchOrderReportApi,
  fetchPaymentReportApi,
  fetchProductReportApi,
  fetchProfitDiscountReportApi,
  fetchRegistrationReportApi,
  fetchReportsOverviewApi,
  fetchReviewReportApi,
  fetchSalesReportApi,
  fetchVehicleReportApi,
  type CategoryReportData,
  type CustomerOrderHistoryData,
  type CustomerReportData,
  type CustomerReportRow,
  type LocationReportData,
  type OrderReportData,
  type PaymentReportData,
  type ProductReportData,
  type ProductReportRow,
  type ProfitDiscountReportData,
  type RegistrationReportData,
  type ReportDatePreset,
  type ReportFilterParams,
  type ReportsOverviewData,
  type ReviewReportData,
  type SalesReportData,
  type VehicleReportData,
} from '@/services/reports.service';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { formatCurrency } from '@/utils/format';
import {
  exportReportCsv,
  exportReportExcel,
  exportReportPdf,
  type ExportReportPayload,
} from '@/utils/reportExport';

const DATE_PRESET_OPTIONS: Array<{ value: ReportDatePreset; label: string }> = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last_7_days', label: 'Last 7 Days' },
  { value: 'last_30_days', label: 'Last 30 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'this_year', label: 'This Year' },
  { value: 'custom', label: 'Custom Date Range' },
];

const ORDER_STATUS_OPTIONS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Returned',
];

const REPORT_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'sales', label: 'Sales' },
  { id: 'products', label: 'Products' },
  { id: 'customers', label: 'Customers' },
  { id: 'orders', label: 'Orders & Payments' },
  { id: 'locations', label: 'Vehicles & Locations' },
  { id: 'insights', label: 'Discounts & Reviews' },
];

const INITIAL_FILTERS: ReportFilterParams = {
  datePreset: 'all',
  startDate: '',
  endDate: '',
  productId: '',
  category: '',
  customerId: '',
  catalogId: '',
  paymentMethod: '',
  orderStatus: '',
  city: '',
  state: '',
};

function BarChartCard({
  title,
  subtitle,
  items,
  formatValue,
}: {
  title: string;
  subtitle?: string;
  items: Array<{ label: string; value: number }>;
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <GlobalCard variant="basic" padding="md">
      <div style={{ marginBottom: '0.75rem' }}>
        <h3 style={{ fontSize: '1.02rem' }}>{title}</h3>
        {subtitle && (
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {items.length === 0 ? (
        <EmptyState message="No data available for selected filters." />
      ) : (
        <div className="bar-chart" style={{ overflowX: 'auto' }}>
          {items.map((item) => {
            const pct = Math.max(6, Math.round((item.value / max) * 100));
            return (
              <div className="bar-col" key={item.label} style={{ minWidth: 44 }}>
                <span className="bar-value">
                  {formatValue ? formatValue(item.value) : item.value}
                </span>
                <div className="bar-fill" style={{ height: `${pct}%` }} />
                <span className="bar-label" title={item.label}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </GlobalCard>
  );
}

export function ReportsAnalytics() {
  const showToast = useStorefrontStore((s) => s.showToast);

  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState<ReportFilterParams>(INITIAL_FILTERS);
  const [salesGranularity, setSalesGranularity] = useState<
    'daily' | 'weekly' | 'monthly' | 'yearly'
  >('monthly');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [overview, setOverview] = useState<ReportsOverviewData | null>(null);
  const [sales, setSales] = useState<SalesReportData | null>(null);
  const [products, setProducts] = useState<ProductReportData | null>(null);
  const [customers, setCustomers] = useState<CustomerReportData | null>(null);
  const [categories, setCategories] = useState<CategoryReportData | null>(null);
  const [orders, setOrders] = useState<OrderReportData | null>(null);
  const [payments, setPayments] = useState<PaymentReportData | null>(null);
  const [vehicles, setVehicles] = useState<VehicleReportData | null>(null);
  const [locations, setLocations] = useState<LocationReportData | null>(null);
  const [profitDiscounts, setProfitDiscounts] =
    useState<ProfitDiscountReportData | null>(null);
  const [registrations, setRegistrations] =
    useState<RegistrationReportData | null>(null);
  const [reviews, setReviews] = useState<ReviewReportData | null>(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyData, setHistoryData] =
    useState<CustomerOrderHistoryData | null>(null);

  const loadAllReports = useCallback(async (activeFilters: ReportFilterParams) => {
    setLoading(true);
    setError(null);
    try {
      const [
        ov,
        sl,
        pr,
        cu,
        ca,
        or,
        pa,
        ve,
        lo,
        pd,
        rg,
        rv,
      ] = await Promise.all([
        fetchReportsOverviewApi(activeFilters),
        fetchSalesReportApi(activeFilters),
        fetchProductReportApi(activeFilters),
        fetchCustomerReportApi(activeFilters),
        fetchCategoryReportApi(activeFilters),
        fetchOrderReportApi(activeFilters),
        fetchPaymentReportApi(activeFilters),
        fetchVehicleReportApi(activeFilters),
        fetchLocationReportApi(activeFilters),
        fetchProfitDiscountReportApi(activeFilters),
        fetchRegistrationReportApi(activeFilters),
        fetchReviewReportApi(),
      ]);
      setOverview(ov);
      setSales(sl);
      setProducts(pr);
      setCustomers(cu);
      setCategories(ca);
      setOrders(or);
      setPayments(pa);
      setVehicles(ve);
      setLocations(lo);
      setProfitDiscounts(pd);
      setRegistrations(rg);
      setReviews(rv);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllReports(filters);
  }, [filters, loadAllReports]);

  const handleOpenCustomerHistory = async (customerId: string) => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const data = await fetchCustomerOrderHistoryApi(customerId);
      setHistoryData(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load history');
      setHistoryOpen(false);
    } finally {
      setHistoryLoading(false);
    }
  };

  const filterSummary = useMemo(() => {
    const parts = [`Period: ${filters.datePreset || 'all'}`];
    if (filters.datePreset === 'custom') {
      parts.push(`${filters.startDate || '...'} to ${filters.endDate || '...'}`);
    }
    if (filters.category) parts.push(`Category: ${filters.category}`);
    if (filters.paymentMethod) parts.push(`Payment: ${filters.paymentMethod}`);
    if (filters.orderStatus) parts.push(`Status: ${filters.orderStatus}`);
    if (filters.state) parts.push(`State: ${filters.state}`);
    if (filters.city) parts.push(`City: ${filters.city}`);
    return parts.join(' | ');
  }, [filters]);

  const buildExportPayload = (): ExportReportPayload => {
    const kpis = overview
      ? [
          {
            label: 'Collected Revenue',
            value: formatCurrency(overview.kpis.totalRevenue),
          },
          {
            label: 'Gross Order Value',
            value: formatCurrency(overview.kpis.grossOrderValue),
          },
          { label: 'Total Orders', value: overview.kpis.totalOrders },
          { label: 'Total Customers', value: overview.kpis.totalCustomers },
          { label: 'Products Sold', value: overview.kpis.productsSold },
        ]
      : [];

    return {
      fileName: `optional-motors-report-${new Date().toISOString().slice(0, 10)}`,
      reportTitle: 'Optional Motors — Reports & Analytics',
      filterSummary,
      kpis,
      sections: [
        {
          title: 'Monthly Sales',
          headers: ['Period', 'Orders', 'Completed', 'Gross Revenue', 'Collected Revenue'],
          rows: (sales?.monthly || []).map((r) => [
            r.period,
            r.orders,
            r.completedOrders,
            r.grossRevenue,
            r.collectedRevenue,
          ]),
        },
        {
          title: 'Product Performance',
          headers: ['SKU', 'Product', 'Category', 'Price', 'Units Sold', 'Revenue', 'Stock'],
          rows: (products?.performance || []).map((p) => [
            p.sku,
            p.name,
            p.category,
            p.price,
            p.unitsSold,
            p.revenue,
            p.inStock ? 'In Stock' : 'Out of Stock',
          ]),
        },
        {
          title: 'Customer Sales',
          headers: ['Name', 'Email', 'Orders', 'Completed', 'Gross Spent', 'Collected'],
          rows: (customers?.customers || []).map((c) => [
            c.name,
            c.email,
            c.totalOrders,
            c.completedOrders,
            c.totalSpent,
            c.collectedSpent,
          ]),
        },
        {
          title: 'Category Sales',
          headers: ['Category', 'Products', 'Orders', 'Units Sold', 'Revenue'],
          rows: (categories?.categories || []).map((c) => [
            c.category,
            c.productCount,
            c.orderCount,
            c.unitsSold,
            c.revenue,
          ]),
        },
        {
          title: 'Location Sales (States)',
          headers: ['State', 'Orders', 'Gross Revenue', 'Collected Revenue'],
          rows: (locations?.byState || []).map((l) => [
            l.state,
            l.orders,
            l.grossRevenue,
            l.collectedRevenue,
          ]),
        },
      ],
    };
  };

  const productColumns: TableColumn<ProductReportRow>[] = [
    {
      key: 'name',
      header: 'Product',
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.name}</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {r.sku} • {r.category}
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      sortable: true,
      render: (r) => formatCurrency(r.price),
    },
    { key: 'unitsSold', header: 'Units Sold', sortable: true },
    {
      key: 'revenue',
      header: 'Revenue',
      sortable: true,
      render: (r) => <strong>{formatCurrency(r.revenue)}</strong>,
    },
    {
      key: 'inStock',
      header: 'Stock',
      render: (r) => (
        <GlobalBadge tone={r.inStock ? 'success' : 'danger'}>
          {r.inStock ? 'In Stock' : 'Out of Stock'}
        </GlobalBadge>
      ),
    },
  ];

  const customerColumns: TableColumn<CustomerReportRow>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortable: true,
      render: (r) => (
        <div>
          <strong>{r.name}</strong>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {r.email}
          </div>
        </div>
      ),
    },
    { key: 'totalOrders', header: 'Orders', sortable: true },
    {
      key: 'totalSpent',
      header: 'Gross Spent',
      sortable: true,
      render: (r) => <strong>{formatCurrency(r.totalSpent)}</strong>,
    },
    {
      key: 'collectedSpent',
      header: 'Collected',
      sortable: true,
      render: (r) => formatCurrency(r.collectedSpent),
    },
    {
      key: 'isVerified',
      header: 'Status',
      render: (r) => (
        <GlobalBadge tone={r.isVerified ? 'success' : 'warning'}>
          {r.isVerified ? 'Verified' : 'Unverified'}
        </GlobalBadge>
      ),
    },
    {
      key: 'actions',
      header: 'History',
      render: (r) => (
        <GlobalButton
          variant="outline"
          size="sm"
          onClick={() => void handleOpenCustomerHistory(r.id)}
        >
          Orders
        </GlobalButton>
      ),
    },
  ];

  const filterOpts = overview?.filterOptions;
  const activeSalesSeries = sales ? sales[salesGranularity] : [];

  const hasAnyFilter =
    (filters.datePreset && filters.datePreset !== 'all') ||
    Boolean(
      filters.productId ||
        filters.paymentMethod ||
        filters.orderStatus,
    );

  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (filters.datePreset && filters.datePreset !== 'all') {
    const label =
      DATE_PRESET_OPTIONS.find((d) => d.value === filters.datePreset)?.label ||
      filters.datePreset;
    activeChips.push({
      label: `Date: ${label}`,
      onClear: () =>
        setFilters((f) => ({
          ...f,
          datePreset: 'all',
          startDate: '',
          endDate: '',
        })),
    });
  }
  if (filters.productId) {
    const pName =
      filterOpts?.products.find((p) => p.id === filters.productId)?.name ||
      filters.productId;
    activeChips.push({
      label: `Product: ${pName}`,
      onClear: () => setFilters((f) => ({ ...f, productId: '' })),
    });
  }
  if (filters.paymentMethod) {
    activeChips.push({
      label: `Payment: ${filters.paymentMethod}`,
      onClear: () => setFilters((f) => ({ ...f, paymentMethod: '' })),
    });
  }
  if (filters.orderStatus) {
    activeChips.push({
      label: `Status: ${filters.orderStatus}`,
      onClear: () => setFilters((f) => ({ ...f, orderStatus: '' })),
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <GlobalPageHeader
        title="Reports & Analytics"
        subtitle="Live MongoDB aggregations across sales, products, customers, payments, catalogs, vehicles, and locations."
        actions={
          <div className="reports-no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <GlobalButton
              variant="outline"
              size="sm"
              leftIcon={<FileSpreadsheet size={15} />}
              disabled={loading || !overview}
              onClick={() => exportReportExcel(buildExportPayload())}
            >
              Excel (.xlsx)
            </GlobalButton>
            <GlobalButton
              variant="outline"
              size="sm"
              leftIcon={<Download size={15} />}
              disabled={loading || !overview}
              onClick={() => exportReportCsv(buildExportPayload())}
            >
              CSV
            </GlobalButton>
            <GlobalButton
              variant="outline"
              size="sm"
              leftIcon={<FileText size={15} />}
              disabled={loading || !overview}
              onClick={() => exportReportPdf(buildExportPayload())}
            >
              PDF
            </GlobalButton>
            <GlobalButton
              variant="primary"
              size="sm"
              leftIcon={<Printer size={15} />}
              onClick={() => window.print()}
            >
              Print
            </GlobalButton>
          </div>
        }
      />

      {/* Clean Single-Row Report Filters */}
      <GlobalCard variant="basic" padding="md" className="reports-no-print">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(175px, 100%), 1fr))',
              gap: '0.75rem',
              alignItems: 'end',
            }}
          >
            <GlobalSelect
              label="Date Range"
              value={filters.datePreset || 'all'}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  datePreset: e.target.value as ReportDatePreset,
                }))
              }
              options={DATE_PRESET_OPTIONS}
            />
            <GlobalSelect
              label="Product"
              value={filters.productId || ''}
              onChange={(e) =>
                setFilters((f) => ({ ...f, productId: e.target.value }))
              }
              options={[
                { value: '', label: 'All Products' },
                ...(filterOpts?.products.map((p) => ({
                  value: p.id,
                  label: p.name,
                })) || []),
              ]}
            />
            <GlobalSelect
              label="Payment Method"
              value={filters.paymentMethod || ''}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  paymentMethod: e.target.value as '' | 'COD' | 'RAZORPAY',
                }))
              }
              options={[
                { value: '', label: 'All Methods' },
                { value: 'RAZORPAY', label: 'Razorpay' },
                { value: 'COD', label: 'Cash on Delivery' },
              ]}
            />
            <GlobalSelect
              label="Order Status"
              value={filters.orderStatus || ''}
              onChange={(e) =>
                setFilters((f) => ({ ...f, orderStatus: e.target.value }))
              }
              options={[
                { value: '', label: 'All Statuses' },
                ...ORDER_STATUS_OPTIONS.map((s) => ({ value: s, label: s })),
              ]}
            />
            {hasAnyFilter && (
              <div>
                <GlobalButton
                  variant="secondary"
                  fullWidth
                  leftIcon={<RotateCcw size={15} />}
                  onClick={() => setFilters(INITIAL_FILTERS)}
                >
                  Reset
                </GlobalButton>
              </div>
            )}
          </div>

          {filters.datePreset === 'custom' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))',
                gap: '0.75rem',
                maxWidth: '460px',
              }}
            >
              <GlobalInput
                type="date"
                label="Start Date"
                value={filters.startDate || ''}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, startDate: e.target.value }))
                }
              />
              <GlobalInput
                type="date"
                label="End Date"
                value={filters.endDate || ''}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, endDate: e.target.value }))
                }
              />
            </div>
          )}

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Active:
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onClear}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    padding: '0.25rem 0.6rem',
                    borderRadius: '999px',
                    border: '1px solid rgba(255, 90, 31, 0.35)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    cursor: 'pointer',
                  }}
                >
                  {chip.label} <X size={12} />
                </button>
              ))}
            </div>
          )}
        </div>
      </GlobalCard>

      {error && <GlobalAlert tone="danger">{error}</GlobalAlert>}

      <div className="reports-no-print">
        <GlobalTabs tabs={REPORT_TABS} activeId={activeTab} onChange={setActiveTab} />
      </div>

      {loading ? (
        <div className="kpi-grid">
          <Skeleton height="120px" />
          <Skeleton height="120px" />
          <Skeleton height="120px" />
          <Skeleton height="120px" />
        </div>
      ) : (
        <>
          {/* KPI Cards (Always Visible) */}
          {overview && (
            <div className="kpi-grid">
              <GlobalCard variant="stats" padding="md">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="kpi-card-label">Collected Revenue</span>
                  <IndianRupee size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="kpi-card-value">
                  {formatCurrency(overview.kpis.totalRevenue)}
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Gross Active: {formatCurrency(overview.kpis.grossOrderValue)}
                  {overview.kpis.salesGrowthPercent !== null &&
                    ` • ${overview.kpis.salesGrowthPercent >= 0 ? '+' : ''}${overview.kpis.salesGrowthPercent}% vs prev`}
                </p>
              </GlobalCard>

              <GlobalCard variant="stats" padding="md">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="kpi-card-label">Total Orders</span>
                  <ShoppingBag size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="kpi-card-value">{overview.kpis.totalOrders}</div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {overview.kpis.completedOrders} active • {overview.kpis.cancelledOrders} cancelled
                </p>
              </GlobalCard>

              <GlobalCard variant="stats" padding="md">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="kpi-card-label">Total Customers</span>
                  <Users size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="kpi-card-value">{overview.kpis.totalCustomers}</div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {overview.kpis.newCustomers} registered in range
                </p>
              </GlobalCard>

              <GlobalCard variant="stats" padding="md">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="kpi-card-label">Products Sold</span>
                  <Package size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="kpi-card-value">{overview.kpis.productsSold}</div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Avg Order Value: {formatCurrency(overview.kpis.avgOrderValue)}
                </p>
              </GlobalCard>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div className="charts-grid">
                <BarChartCard
                  title="Monthly Revenue"
                  subtitle="Gross order revenue excluding cancelled/returned"
                  items={(sales?.monthly || []).map((m) => ({
                    label: m.period,
                    value: m.grossRevenue,
                  }))}
                  formatValue={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <BarChartCard
                  title="Monthly Orders"
                  subtitle="Total orders placed per month"
                  items={(sales?.monthly || []).map((m) => ({
                    label: m.period,
                    value: m.orders,
                  }))}
                />
              </div>

              <div className="charts-grid">
                <BarChartCard
                  title="Category-Wise Sales"
                  subtitle="Revenue by product category"
                  items={(categories?.categories || []).map((c) => ({
                    label: c.category,
                    value: c.revenue,
                  }))}
                  formatValue={(v) => formatCurrency(v)}
                />

                <GlobalCard variant="basic" padding="md">
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.75rem' }}>
                    COD vs Razorpay &amp; Order Status
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {(payments?.byMethod || []).map((m) => (
                      <div
                        key={m.paymentMethod}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.65rem 0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-color)',
                          backgroundColor: 'var(--bg-secondary)',
                        }}
                      >
                        <div>
                          <strong>{m.paymentMethod}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {m.totalOrders} orders • {m.paidOrders} paid • {m.pendingOrders} pending
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <strong>{formatCurrency(m.collectedAmount)}</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            of {formatCurrency(m.totalAmount)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.9rem' }}>
                    {(orders?.distribution || []).map((d) => (
                      <GlobalBadge key={d.status} tone="info">
                        {d.status}: {d.count}
                      </GlobalBadge>
                    ))}
                  </div>
                </GlobalCard>
              </div>

              <div className="charts-grid">
                <GlobalCard variant="basic" padding="md">
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.75rem' }}>
                    Top-Selling Products
                  </h3>
                  <GlobalTable
                    columns={productColumns}
                    data={products?.bestSelling || []}
                    searchable={false}
                    pageSize={5}
                    emptyMessage="No product sales yet."
                  />
                </GlobalCard>

                <GlobalCard variant="basic" padding="md">
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.75rem' }}>
                    Recent Sales Activity
                  </h3>
                  <GlobalTable
                    columns={[
                      { key: 'orderNumber', header: 'Order' },
                      { key: 'customerName', header: 'Customer' },
                      {
                        key: 'total',
                        header: 'Amount',
                        render: (r) => <strong>{formatCurrency(r.total)}</strong>,
                      },
                      {
                        key: 'orderStatus',
                        header: 'Status',
                        render: (r) => <GlobalBadge tone="info">{r.orderStatus}</GlobalBadge>,
                      },
                    ]}
                    data={overview?.recentSales || []}
                    searchable={false}
                    pageSize={5}
                    emptyMessage="No recent sales."
                  />
                </GlobalCard>
              </div>
            </>
          )}

          {activeTab === 'sales' && sales && (
            <>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((g) => (
                  <GlobalButton
                    key={g}
                    variant={salesGranularity === g ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setSalesGranularity(g)}
                  >
                    {g.charAt(0).toUpperCase() + g.slice(1)} Sales
                  </GlobalButton>
                ))}
              </div>
              <BarChartCard
                title={`${salesGranularity.toUpperCase()} Revenue`}
                items={activeSalesSeries.map((r) => ({
                  label: r.period,
                  value: r.grossRevenue,
                }))}
                formatValue={(v) => formatCurrency(v)}
              />
              <GlobalCard variant="basic" padding="md">
                <GlobalTable
                  columns={[
                    { key: 'period', header: 'Period', sortable: true },
                    { key: 'orders', header: 'Orders', sortable: true },
                    { key: 'completedOrders', header: 'Active Orders', sortable: true },
                    {
                      key: 'grossRevenue',
                      header: 'Gross Revenue',
                      sortable: true,
                      render: (r) => formatCurrency(r.grossRevenue),
                    },
                    {
                      key: 'collectedRevenue',
                      header: 'Collected Revenue',
                      sortable: true,
                      render: (r) => <strong>{formatCurrency(r.collectedRevenue)}</strong>,
                    },
                  ]}
                  data={activeSalesSeries}
                  searchable={false}
                  emptyMessage="No sales records for this period."
                />
              </GlobalCard>
            </>
          )}

          {activeTab === 'products' && products && (
            <>
              <div className="charts-grid">
                <GlobalCard variant="basic" padding="md">
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.75rem' }}>
                    Best-Selling Products
                  </h3>
                  <GlobalTable
                    columns={productColumns}
                    data={products.bestSelling}
                    searchable={false}
                    pageSize={5}
                  />
                </GlobalCard>
                <GlobalCard variant="basic" padding="md">
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.75rem' }}>
                    Least-Selling Products
                  </h3>
                  <GlobalTable
                    columns={productColumns}
                    data={products.leastSelling}
                    searchable={false}
                    pageSize={5}
                  />
                </GlobalCard>
              </div>
              <GlobalCard variant="basic" padding="md">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.02rem' }}>All Product Performance</h3>
                  <GlobalBadge tone={products.outOfStockCount > 0 ? 'warning' : 'success'}>
                    Out of Stock: {products.outOfStockCount} (Numeric low-stock threshold not tracked)
                  </GlobalBadge>
                </div>
                <GlobalTable
                  columns={productColumns}
                  data={products.performance}
                  searchPlaceholder="Search products..."
                />
              </GlobalCard>
            </>
          )}

          {activeTab === 'customers' && customers && (
            <>
              <div className="kpi-grid">
                <GlobalCard variant="stats" padding="md">
                  <span className="kpi-card-label">New Registrations</span>
                  <div className="kpi-card-value">{customers.newRegistrations}</div>
                </GlobalCard>
                <GlobalCard variant="stats" padding="md">
                  <span className="kpi-card-label">Repeat Customers (2+ orders)</span>
                  <div className="kpi-card-value">{customers.repeatCustomersCount}</div>
                </GlobalCard>
                <GlobalCard variant="stats" padding="md">
                  <span className="kpi-card-label">Inactive Customers (0 orders)</span>
                  <div className="kpi-card-value">{customers.inactiveCustomersCount}</div>
                </GlobalCard>
              </div>
              <GlobalCard variant="basic" padding="md">
                <h3 style={{ fontSize: '1.02rem', marginBottom: '0.75rem' }}>
                  Customer Sales &amp; Top Spenders
                </h3>
                <GlobalTable
                  columns={customerColumns}
                  data={customers.customers}
                  searchPlaceholder="Search customers..."
                />
              </GlobalCard>
            </>
          )}

          {activeTab === 'orders' && (
            <div className="charts-grid">
              <GlobalCard variant="basic" padding="md">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.02rem' }}>Order Status &amp; Fulfillment</h3>
                  <GlobalBadge tone="success">
                    Fulfillment Rate: {orders?.fulfillmentRatePercent || 0}%
                  </GlobalBadge>
                </div>
                <GlobalTable
                  columns={[
                    { key: 'status', header: 'Order Status' },
                    { key: 'count', header: 'Orders', sortable: true },
                    {
                      key: 'amount',
                      header: 'Order Value',
                      render: (r) => formatCurrency(r.amount),
                    },
                  ]}
                  data={orders?.distribution || []}
                  searchable={false}
                />
              </GlobalCard>

              <GlobalCard variant="basic" padding="md">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <CreditCard size={18} style={{ color: 'var(--accent)' }} />
                  <h3 style={{ fontSize: '1.02rem' }}>Payment Method &amp; Status Breakdown</h3>
                </div>
                <GlobalTable
                  columns={[
                    { key: 'paymentMethod', header: 'Method' },
                    { key: 'paymentStatus', header: 'Payment Status' },
                    { key: 'orders', header: 'Orders', sortable: true },
                    {
                      key: 'amount',
                      header: 'Amount',
                      render: (r) => formatCurrency(r.amount),
                    },
                  ]}
                  data={payments?.breakdown || []}
                  searchable={false}
                />
              </GlobalCard>
            </div>
          )}

          {activeTab === 'locations' && (
            <div className="charts-grid">
              <GlobalCard variant="basic" padding="md">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Car size={18} style={{ color: 'var(--accent)' }} />
                  <h3 style={{ fontSize: '1.02rem' }}>Vehicle Type &amp; Model Demand</h3>
                </div>
                <GlobalTable
                  columns={[
                    { key: 'vehicleType', header: 'Vehicle Type' },
                    { key: 'productCount', header: 'Products' },
                    { key: 'unitsSold', header: 'Units Sold' },
                    {
                      key: 'revenue',
                      header: 'Revenue',
                      render: (r) => <strong>{formatCurrency(r.revenue)}</strong>,
                    },
                  ]}
                  data={vehicles?.byVehicleType || []}
                  searchable={false}
                />
                {vehicles && vehicles.byCompatibility.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
                    {vehicles.byCompatibility.map((m) => (
                      <GlobalBadge key={m.model} tone="info">
                        {m.model}: {m.unitsSold} sold
                      </GlobalBadge>
                    ))}
                  </div>
                )}
              </GlobalCard>

              <GlobalCard variant="basic" padding="md">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <MapPin size={18} style={{ color: 'var(--accent)' }} />
                  <h3 style={{ fontSize: '1.02rem' }}>State &amp; City Sales</h3>
                </div>
                <GlobalTable
                  columns={[
                    { key: 'city', header: 'City', sortable: true },
                    { key: 'state', header: 'State', sortable: true },
                    { key: 'orders', header: 'Orders', sortable: true },
                    {
                      key: 'grossRevenue',
                      header: 'Gross Revenue',
                      render: (r) => <strong>{formatCurrency(r.grossRevenue)}</strong>,
                    },
                  ]}
                  data={locations?.byCity || []}
                  searchable={false}
                  pageSize={6}
                />
              </GlobalCard>
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="charts-grid">
              <GlobalCard variant="basic" padding="md">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <TrendingUp size={18} style={{ color: 'var(--accent)' }} />
                  <h3 style={{ fontSize: '1.02rem' }}>Discounts &amp; Revenue</h3>
                </div>
                {profitDiscounts && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div className="total-row">
                      <span>Gross Revenue</span>
                      <strong>{formatCurrency(profitDiscounts.grossRevenue)}</strong>
                    </div>
                    <div className="total-row">
                      <span>Collected Revenue</span>
                      <strong>{formatCurrency(profitDiscounts.collectedRevenue)}</strong>
                    </div>
                    <div className="total-row">
                      <span>Catalog MRP Value</span>
                      <span>{formatCurrency(profitDiscounts.catalogMrpValue)}</span>
                    </div>
                    <div className="total-row">
                      <span>Total Discounts (Catalog + Order)</span>
                      <strong>{formatCurrency(profitDiscounts.totalDiscounts)}</strong>
                    </div>
                    <GlobalAlert tone="info">{profitDiscounts.note}</GlobalAlert>
                  </div>
                )}
              </GlobalCard>

              <GlobalCard variant="basic" padding="md">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <UserPlus size={18} style={{ color: 'var(--accent)' }} />
                  <h3 style={{ fontSize: '1.02rem' }}>Registrations &amp; Reviews</h3>
                </div>
                {registrations && reviews && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div className="total-row">
                      <span>Registrations in Range</span>
                      <strong>{registrations.totalRegistrations}</strong>
                    </div>
                    <div className="total-row">
                      <span>Verified vs Unverified</span>
                      <span>
                        {registrations.verifiedCustomers} verified / {registrations.unverifiedCustomers} unverified
                      </span>
                    </div>
                    <div className="total-row">
                      <span>Store Reviews ({reviews.totalReviews})</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Star size={14} style={{ color: 'var(--accent)' }} />
                        <strong>{reviews.averageRating}</strong> ({reviews.fiveStarReviews} five-star)
                      </span>
                    </div>
                  </div>
                )}
              </GlobalCard>
            </div>
          )}
        </>
      )}

      {/* Individual Customer Order History Modal */}
      <GlobalModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title={
          historyData
            ? `Order History — ${historyData.customer.name}`
            : 'Customer Order History'
        }
        size="lg"
      >
        {historyLoading || !historyData ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
            <Spinner size={30} />
          </div>
        ) : (
          <GlobalTable
            columns={[
              { key: 'orderNumber', header: 'Order #' },
              { key: 'itemCount', header: 'Items' },
              {
                key: 'total',
                header: 'Total',
                render: (o) => <strong>{formatCurrency(o.total)}</strong>,
              },
              { key: 'paymentMethod', header: 'Method' },
              {
                key: 'orderStatus',
                header: 'Status',
                render: (o) => <GlobalBadge tone="info">{o.orderStatus}</GlobalBadge>,
              },
            ]}
            data={historyData.orders}
            searchable={false}
            emptyMessage="This customer has not placed any orders yet."
          />
        )}
      </GlobalModal>
    </div>
  );
}
