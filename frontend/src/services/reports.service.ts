import { apiRequest } from '@/services/api';
import { ENDPOINTS } from '@/services/endpoints';

export type ReportDatePreset =
  | 'all'
  | 'today'
  | 'yesterday'
  | 'last_7_days'
  | 'last_30_days'
  | 'this_month'
  | 'last_month'
  | 'this_year'
  | 'custom';

export interface ReportFilterParams {
  datePreset?: ReportDatePreset;
  startDate?: string;
  endDate?: string;
  productId?: string;
  category?: string;
  customerId?: string;
  catalogId?: string;
  paymentMethod?: 'COD' | 'RAZORPAY' | '';
  orderStatus?: string;
  city?: string;
  state?: string;
}

export interface ReportsOverviewData {
  kpis: {
    totalRevenue: number;
    grossOrderValue: number;
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalCustomers: number;
    newCustomers: number;
    productsSold: number;
    avgOrderValue: number;
    previousPeriodGross: number;
    salesGrowthPercent: number | null;
  };
  recentSales: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    city: string;
    total: number;
    paymentMethod: string;
    paymentStatus: string;
    orderStatus: string;
    createdAt: string;
  }>;
  filterOptions: {
    products: Array<{ id: string; name: string; category: string }>;
    categories: string[];
    catalogs: Array<{ id: string; title: string; code: string }>;
    customers: Array<{ id: string; name: string; email: string }>;
    cities: string[];
    states: string[];
  };
}

export interface SalesPeriodRow {
  period: string;
  orders: number;
  completedOrders: number;
  grossRevenue: number;
  collectedRevenue: number;
}

export interface SalesReportData {
  daily: SalesPeriodRow[];
  weekly: SalesPeriodRow[];
  monthly: SalesPeriodRow[];
  yearly: SalesPeriodRow[];
  byPaymentMethod: Array<{
    paymentMethod: string;
    orders: number;
    grossRevenue: number;
    collectedRevenue: number;
  }>;
  byOrderStatus: Array<{
    orderStatus: string;
    orders: number;
    grossRevenue: number;
  }>;
}

export interface ProductReportRow {
  productId: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  vehicleType: string;
  price: number;
  mrp: number;
  inStock: boolean;
  unitsSold: number;
  revenue: number;
  orderCount: number;
}

export interface ProductReportData {
  totalProducts: number;
  outOfStockCount: number;
  stockQuantityTracked: boolean;
  performance: ProductReportRow[];
  bestSelling: ProductReportRow[];
  leastSelling: ProductReportRow[];
  outOfStock: ProductReportRow[];
}

export interface CustomerReportRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  isVerified: boolean;
  accountStatus: string;
  createdAt: string;
  totalOrders: number;
  completedOrders: number;
  totalSpent: number;
  collectedSpent: number;
  lastOrderAt: string | null;
}

export interface CustomerReportData {
  totalCustomers: number;
  newRegistrations: number;
  repeatCustomersCount: number;
  inactiveCustomersCount: number;
  topSpending: CustomerReportRow[];
  customers: CustomerReportRow[];
}

export interface CustomerOrderHistoryData {
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
    isVerified: boolean;
    accountStatus: string;
    createdAt: string;
  };
  orders: Array<{
    id: string;
    orderNumber: string;
    itemCount: number;
    total: number;
    paymentMethod: string;
    paymentStatus: string;
    orderStatus: string;
    createdAt: string;
  }>;
}

export interface CategoryReportData {
  bestSellingCategory: {
    category: string;
    productCount: number;
    unitsSold: number;
    revenue: number;
    orderCount: number;
  } | null;
  categories: Array<{
    category: string;
    productCount: number;
    unitsSold: number;
    revenue: number;
    orderCount: number;
  }>;
}

export interface OrderReportData {
  totalOrders: number;
  pending: number;
  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  fulfillmentRatePercent: number;
  distribution: Array<{ status: string; count: number; amount: number }>;
}

export interface PaymentReportData {
  byMethod: Array<{
    paymentMethod: string;
    totalOrders: number;
    totalAmount: number;
    collectedAmount: number;
    paidOrders: number;
    pendingOrders: number;
    failedOrders: number;
    refundedOrders: number;
  }>;
  breakdown: Array<{
    paymentMethod: string;
    paymentStatus: string;
    orders: number;
    amount: number;
  }>;
}

export interface CatalogReportData {
  bestPerformingCatalog: {
    id: string;
    code: string;
    title: string;
    productCount: number;
    unitsSold: number;
    revenue: number;
    orderCount: number;
  } | null;
  catalogs: Array<{
    id: string;
    code: string;
    title: string;
    productCount: number;
    unitsSold: number;
    revenue: number;
    orderCount: number;
  }>;
}

export interface VehicleReportData {
  byVehicleType: Array<{
    vehicleType: string;
    productCount: number;
    unitsSold: number;
    revenue: number;
  }>;
  byCompatibility: Array<{
    model: string;
    unitsSold: number;
    revenue: number;
  }>;
}

export interface LocationReportData {
  byState: Array<{
    state: string;
    orders: number;
    grossRevenue: number;
    collectedRevenue: number;
  }>;
  byCity: Array<{
    city: string;
    state: string;
    orders: number;
    grossRevenue: number;
    collectedRevenue: number;
  }>;
  byPin: Array<{
    pin: string;
    city: string;
    state: string;
    orders: number;
    grossRevenue: number;
  }>;
}

export interface ProfitDiscountReportData {
  grossRevenue: number;
  collectedRevenue: number;
  shippingTotal: number;
  catalogMrpValue: number;
  catalogDiscounts: number;
  orderLevelDiscounts: number;
  totalDiscounts: number;
  costTrackingAvailable: boolean;
  productCost: number | null;
  grossProfit: number | null;
  note: string;
}

export interface RegistrationReportData {
  totalRegistrations: number;
  verifiedCustomers: number;
  unverifiedCustomers: number;
  daily: Array<{ period: string; registrations: number }>;
  monthly: Array<{ period: string; registrations: number }>;
}

export interface ReviewReportData {
  totalReviews: number;
  averageRating: number;
  fiveStarReviews: number;
  lowRatedReviews: number;
  productLinkingAvailable: boolean;
  reviews: Array<{
    id: string;
    author: string;
    vehicle: string;
    city: string;
    rating: number;
    quote: string;
    verified: boolean;
  }>;
}

function buildQuery(params: ReportFilterParams): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      qs.set(key, String(val).trim());
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export async function fetchReportsOverviewApi(params: ReportFilterParams) {
  const res = await apiRequest<ReportsOverviewData>(
    `${ENDPOINTS.ADMIN_REPORTS}/overview${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchSalesReportApi(params: ReportFilterParams) {
  const res = await apiRequest<SalesReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/sales${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchProductReportApi(params: ReportFilterParams) {
  const res = await apiRequest<ProductReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/products${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchCustomerReportApi(params: ReportFilterParams) {
  const res = await apiRequest<CustomerReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/customers${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchCustomerOrderHistoryApi(customerId: string) {
  const res = await apiRequest<CustomerOrderHistoryData>(
    `${ENDPOINTS.ADMIN_REPORTS}/customers/${encodeURIComponent(customerId)}/orders`,
  );
  return res.data;
}

export async function fetchCategoryReportApi(params: ReportFilterParams) {
  const res = await apiRequest<CategoryReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/categories${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchOrderReportApi(params: ReportFilterParams) {
  const res = await apiRequest<OrderReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/orders${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchPaymentReportApi(params: ReportFilterParams) {
  const res = await apiRequest<PaymentReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/payments${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchCatalogReportApi(params: ReportFilterParams) {
  const res = await apiRequest<CatalogReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/catalogs${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchVehicleReportApi(params: ReportFilterParams) {
  const res = await apiRequest<VehicleReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/vehicles${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchLocationReportApi(params: ReportFilterParams) {
  const res = await apiRequest<LocationReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/locations${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchProfitDiscountReportApi(params: ReportFilterParams) {
  const res = await apiRequest<ProfitDiscountReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/profit-discounts${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchRegistrationReportApi(params: ReportFilterParams) {
  const res = await apiRequest<RegistrationReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/registrations${buildQuery(params)}`,
  );
  return res.data;
}

export async function fetchReviewReportApi() {
  const res = await apiRequest<ReviewReportData>(
    `${ENDPOINTS.ADMIN_REPORTS}/reviews`,
  );
  return res.data;
}
