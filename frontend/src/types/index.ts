export type ProductCategory =
  | 'Chandeliers'
  | 'Pendant Lights'
  | 'Wall Lights'
  | 'Table & Floor Lamps'
  | 'Architectural & Track'
  | 'Outdoor Lights';

export type CategoryFilter = 'All' | ProductCategory;

export type UserRole = 'admin' | 'customer';
export type RoleCode = 0 | 1; // 0 = customer, 1 = admin
export type AccountStatus = 'active' | 'blocked';
export type PaymentMethod = 'COD' | 'RAZORPAY';
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';
export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  roleCode?: RoleCode;
  isVerified: boolean;
  accountStatus: AccountStatus;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  token: string;
  expiresAt: string;
  user: UserProfile;
  verificationToken?: string;
}

export interface CustomerAddress {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt?: string;
}

export type VehicleType = string;

export interface Product {
  id: string;
  sku?: string;
  name: string;
  price: number;
  mrp?: number;
  discountPercent?: number;
  category: ProductCategory | string;
  brand?: string;
  vehicleType?: VehicleType;
  compatibleModels?: string;
  catalog?: string;
  attributes?: Record<string, string>;
  description: string;
  image: string;
  images?: string[];
  featured: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isHotSelling?: boolean;
  bodyColor?: string;
  wattageOptions?: string[];
  cctOptions?: string[];
  specSheetUrl?: string;
  madeToOrder?: boolean;
  leadTimeText?: string;
  inStock?: boolean;
  originalPrice?: number;
  discountedPrice?: number;
  discountAmount?: number;
  savingsAmount?: number;
  appliedDiscountName?: string | null;
  appliedDiscountType?: string | null;
  bogoLabel?: string | null;
}

export type MasterType =
  | 'categories'
  | 'catalogs'
  | 'vehicle-types'
  | 'shipping-charges';

export interface MasterRecordItem {
  id: string;
  type: MasterType;
  title: string;
  code?: string;
  subtitle?: string;
  description?: string;
  image?: string;
  data?: Record<string, unknown>;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export type PublicMastersData = Record<MasterType, MasterRecordItem[]>;

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

export interface OrderCustomer {
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
}

export interface OrderItemPayload {
  productId: string;
  qty: number;
}

export interface OrderStatusHistoryItem {
  status: OrderStatus;
  note?: string;
  updatedBy?: string;
  updatedAt: string;
}

export interface ShipmentTrackingEvent {
  status: string;
  activity: string;
  location?: string;
  date: string;
  eventKey?: string;
}

export interface ShippingDetails {
  shiprocketOrderId?: number;
  shipmentId?: number;
  trackingId?: string;
  awbCode?: string;
  courierId?: number;
  courierName?: string;
  shippingCost?: number;
  estimatedDeliveryDate?: string;
  trackingStatus?: string;
  pickupStatus?: string;
  pickupScheduledDate?: string;
  labelUrl?: string;
  manifestUrl?: string;
  trackingUrl?: string;
  trackingHistory?: ShipmentTrackingEvent[];
}

export interface ShiprocketCourierOption {
  courierCompanyId: number;
  courierName: string;
  rate: number;
  etd: string;
  estimatedDeliveryDays: number | string;
  codAvailable: boolean;
  rating: number;
  isRecommended?: boolean;
  isSurface?: boolean;
}

export interface ServiceabilityResult {
  pickupPincode: string;
  deliveryPincode: string;
  weightKg: number;
  recommendedCourier: ShiprocketCourierOption | null;
  couriers: ShiprocketCourierOption[];
}

export interface CreatedOrder {
  id: string;
  orderNumber: string;
  userId?: string | null;
  customer: OrderCustomer;
  items: Array<{
    productId: string;
    name: string;
    originalPrice?: number;
    price: number;
    discountAmount?: number;
    appliedDiscountName?: string | null;
    qty: number;
    image?: string;
  }>;
  subtotal: number;
  shipping: number;
  discount?: number;
  total: number;
  couponCode?: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  status: string;
  paymentDetails?: {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    verifiedAt?: string;
  };
  shippingDetails?: ShippingDetails;
  statusHistory?: OrderStatusHistoryItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface AdminDashboardData {
  stats: {
    totalCustomers: number;
    totalProducts: number;
    totalOrders: number;
    pendingOrders: number;
    processingOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    totalSalesRevenue: number;
  };
  charts: {
    monthlySales: Array<{
      month: string;
      label: string;
      revenue: number;
      orders: number;
    }>;
    monthlyCustomers: Array<{
      month: string;
      label: string;
      count: number;
    }>;
    bestSellingProducts: Array<{
      productId: string;
      name: string;
      totalQty: number;
      totalRevenue: number;
    }>;
  };
  recentOrders: CreatedOrder[];
}

export interface AdminCustomerSummary extends UserProfile {
  totalOrders: number;
  totalSpent: number;
}

export interface AdminCustomerDetail {
  customer: AdminCustomerSummary;
  addresses: CustomerAddress[];
  orders: CreatedOrder[];
}

export interface Review {
  id: string;
  author: string;
  vehicle: string;
  city: string;
  rating: number;
  quote: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
