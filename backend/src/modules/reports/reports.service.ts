import httpStatus from 'http-status';
import mongoose, { type PipelineStage } from 'mongoose';
import { MasterRecord, type IMasterRecord } from '@/modules/masters/master.model';
import { Order, type IOrder } from '@/modules/orders/order.model';
import { Product, type IProduct } from '@/modules/products/product.model';
import { Review } from '@/modules/reviews/review.model';
import { User, type IUser } from '@/modules/users/user.model';
import type { ReportFilterQuery } from '@/modules/reports/reports.validation';
import { ApiError } from '@/shared/utils/ApiError';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

interface ResolvedRange {
  start?: Date;
  end?: Date;
  prevStart?: Date;
  prevEnd?: Date;
}

function startOfIstDay(d: Date): Date {
  const ist = new Date(d.getTime() + IST_OFFSET_MS);
  const utcMidnight = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  return new Date(utcMidnight - IST_OFFSET_MS);
}

function endOfIstDay(d: Date): Date {
  return new Date(startOfIstDay(d).getTime() + 24 * 60 * 60 * 1000 - 1);
}

export function resolveDateRange(query: Partial<ReportFilterQuery>): ResolvedRange {
  const preset = query.datePreset || 'all';
  const now = new Date();
  const todayStart = startOfIstDay(now);
  const todayEnd = endOfIstDay(now);

  let start: Date | undefined;
  let end: Date | undefined;

  if (preset === 'today') {
    start = todayStart;
    end = todayEnd;
  } else if (preset === 'yesterday') {
    const y = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
    start = y;
    end = endOfIstDay(y);
  } else if (preset === 'last_7_days') {
    start = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);
    end = todayEnd;
  } else if (preset === 'last_30_days') {
    start = new Date(todayStart.getTime() - 29 * 24 * 60 * 60 * 1000);
    end = todayEnd;
  } else if (preset === 'this_month') {
    const ist = new Date(now.getTime() + IST_OFFSET_MS);
    start = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - IST_OFFSET_MS);
    end = todayEnd;
  } else if (preset === 'last_month') {
    const ist = new Date(now.getTime() + IST_OFFSET_MS);
    const firstThisMonth = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1);
    const firstLastMonth = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth() - 1, 1);
    start = new Date(firstLastMonth - IST_OFFSET_MS);
    end = new Date(firstThisMonth - IST_OFFSET_MS - 1);
  } else if (preset === 'this_year') {
    const ist = new Date(now.getTime() + IST_OFFSET_MS);
    start = new Date(Date.UTC(ist.getUTCFullYear(), 0, 1) - IST_OFFSET_MS);
    end = todayEnd;
  } else if (preset === 'custom') {
    if (query.startDate) {
      const parsed = new Date(`${query.startDate}T00:00:00.000+05:30`);
      if (!Number.isNaN(parsed.getTime())) start = parsed;
    }
    if (query.endDate) {
      const parsed = new Date(`${query.endDate}T23:59:59.999+05:30`);
      if (!Number.isNaN(parsed.getTime())) end = parsed;
    }
  }

  if (start && end) {
    const span = Math.max(24 * 60 * 60 * 1000, end.getTime() - start.getTime() + 1);
    return {
      start,
      end,
      prevStart: new Date(start.getTime() - span),
      prevEnd: new Date(start.getTime() - 1),
    };
  }

  return { start, end };
}

interface MatchContext {
  orderMatch: Record<string, unknown>;
  allowedProductIds: Set<string> | null;
  range: ResolvedRange;
}

async function buildMatchContext(
  query: Partial<ReportFilterQuery>,
  overrideRange?: { start?: Date; end?: Date },
): Promise<MatchContext> {
  const range = resolveDateRange(query);
  const start = overrideRange ? overrideRange.start : range.start;
  const end = overrideRange ? overrideRange.end : range.end;

  const orderMatch: Record<string, unknown> = {};
  if (start || end) {
    const createdAt: Record<string, Date> = {};
    if (start) createdAt.$gte = start;
    if (end) createdAt.$lte = end;
    orderMatch.createdAt = createdAt;
  }

  if (query.paymentMethod) {
    orderMatch.paymentMethod = query.paymentMethod;
  }
  if (query.orderStatus) {
    orderMatch.orderStatus = query.orderStatus;
  }
  if (query.city) {
    orderMatch['customer.city'] = { $regex: new RegExp(`^${escapeRegex(query.city)}$`, 'i') };
  }
  if (query.state) {
    orderMatch['customer.state'] = { $regex: new RegExp(`^${escapeRegex(query.state)}$`, 'i') };
  }
  if (query.customerId && mongoose.Types.ObjectId.isValid(query.customerId)) {
    orderMatch.userId = new mongoose.Types.ObjectId(query.customerId);
  }

  let allowedProductIds: Set<string> | null = null;
  const intersectIds = (ids: string[]) => {
    const next = new Set(ids);
    if (!allowedProductIds) {
      allowedProductIds = next;
    } else {
      allowedProductIds = new Set([...allowedProductIds].filter((id) => next.has(id)));
    }
  };

  if (query.productId) {
    intersectIds([query.productId]);
  }
  if (query.category) {
    const catProducts = await Product.find({ category: query.category })
      .select('productId')
      .lean();
    intersectIds(catProducts.map((p) => p.productId));
  }
  if (query.catalogId && mongoose.Types.ObjectId.isValid(query.catalogId)) {
    const catalog = await MasterRecord.findOne({
      _id: query.catalogId,
      type: 'catalogs',
    }).lean<IMasterRecord | null>();
    const rawIds = catalog?.data?.productIds;
    const ids = Array.isArray(rawIds)
      ? rawIds.filter((id): id is string => typeof id === 'string')
      : [];
    intersectIds(ids);
  }

  if (allowedProductIds) {
    orderMatch['items.productId'] = { $in: [...allowedProductIds] };
  }

  return { orderMatch, allowedProductIds, range };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Collected revenue expression:
// - Excludes Cancelled and Returned orders
// - RAZORPAY counts only when paymentStatus === 'Paid'
// - COD counts only when orderStatus === 'Delivered' AND paymentStatus === 'Paid'
const COLLECTED_ORDER_REVENUE_EXPR = {
  $cond: [
    {
      $and: [
        { $not: { $in: ['$orderStatus', ['Cancelled', 'Returned']] } },
        {
          $or: [
            {
              $and: [
                { $eq: ['$paymentMethod', 'RAZORPAY'] },
                { $eq: ['$paymentStatus', 'Paid'] },
              ],
            },
            {
              $and: [
                { $eq: ['$paymentMethod', 'COD'] },
                { $eq: ['$orderStatus', 'Delivered'] },
                { $eq: ['$paymentStatus', 'Paid'] },
              ],
            },
          ],
        },
      ],
    },
    '$total',
    0,
  ],
};

const GROSS_ACTIVE_ORDER_REVENUE_EXPR = {
  $cond: [
    { $not: { $in: ['$orderStatus', ['Cancelled', 'Returned']] } },
    '$total',
    0,
  ],
};

export const getFilterOptions = async () => {
  const [products, categories, catalogs, customers, locations] = await Promise.all([
    Product.find().select('productId name category').sort({ name: 1 }).lean(),
    MasterRecord.find({ type: 'categories', isActive: true })
      .select('title code')
      .sort({ sortOrder: 1, title: 1 })
      .lean(),
    MasterRecord.find({ type: 'catalogs', isActive: true })
      .select('_id title code')
      .sort({ sortOrder: 1, title: 1 })
      .lean(),
    User.find({ roleCode: 0, isVerified: true }).select('_id name email').sort({ name: 1 }).lean(),
    Order.aggregate<{ _id: null; cities: string[]; states: string[] }>([
      {
        $group: {
          _id: null,
          cities: { $addToSet: '$customer.city' },
          states: { $addToSet: '$customer.state' },
        },
      },
    ]),
  ]);

  const loc = locations[0] || { cities: [], states: [] };
  return {
    products: products.map((p) => ({
      id: p.productId,
      name: p.name,
      category: p.category,
    })),
    categories: categories.map((c) => c.title),
    catalogs: catalogs.map((c) => ({
      id: String(c._id),
      title: c.title,
      code: c.code || '',
    })),
    customers: customers.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
    })),
    cities: loc.cities.filter(Boolean).sort((a, b) => a.localeCompare(b)),
    states: loc.states.filter(Boolean).sort((a, b) => a.localeCompare(b)),
  };
};

export const getOverviewReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch, range } = await buildMatchContext(query);

  const userCreatedMatch: Record<string, unknown> = { roleCode: 0, isVerified: true };
  if (range.start || range.end) {
    const createdAt: Record<string, Date> = {};
    if (range.start) createdAt.$gte = range.start;
    if (range.end) createdAt.$lte = range.end;
    userCreatedMatch.createdAt = createdAt;
  }

  const [orderSummary, itemsSummary, totalCustomers, newCustomers, recentOrders, filterOptions] =
    await Promise.all([
      Order.aggregate([
        { $match: orderMatch },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            completedOrders: {
              $sum: {
                $cond: [
                  { $not: { $in: ['$orderStatus', ['Cancelled', 'Returned']] } },
                  1,
                  0,
                ],
              },
            },
            cancelledOrders: {
              $sum: { $cond: [{ $eq: ['$orderStatus', 'Cancelled'] }, 1, 0] },
            },
            grossOrderValue: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR },
            collectedRevenue: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
          },
        },
      ]),
      Order.aggregate([
        {
          $match: {
            ...orderMatch,
            orderStatus: { $nin: ['Cancelled', 'Returned'] },
          },
        },
        { $unwind: '$items' },
        { $group: { _id: null, productsSold: { $sum: '$items.qty' } } },
      ]),
      User.countDocuments({ roleCode: 0, isVerified: true }),
      User.countDocuments(userCreatedMatch),
      Order.find(orderMatch)
        .sort({ createdAt: -1 })
        .limit(10)
        .select('orderNumber customer.name customer.city total paymentMethod paymentStatus orderStatus createdAt')
        .lean(),
      getFilterOptions(),
    ]);

  let previousRevenue = 0;
  let salesGrowthPercent: number | null = null;
  if (range.prevStart && range.prevEnd) {
    const prevCtx = await buildMatchContext(query, {
      start: range.prevStart,
      end: range.prevEnd,
    });
    const prevAgg = await Order.aggregate([
      { $match: prevCtx.orderMatch },
      { $group: { _id: null, grossOrderValue: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR } } },
    ]);
    previousRevenue = prevAgg[0]?.grossOrderValue || 0;
    const currGross = orderSummary[0]?.grossOrderValue || 0;
    if (previousRevenue > 0) {
      salesGrowthPercent = Number(
        (((currGross - previousRevenue) / previousRevenue) * 100).toFixed(1),
      );
    } else if (currGross > 0) {
      salesGrowthPercent = 100;
    } else {
      salesGrowthPercent = 0;
    }
  }

  const summary = orderSummary[0] || {
    totalOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    grossOrderValue: 0,
    collectedRevenue: 0,
  };

  return {
    kpis: {
      totalRevenue: summary.collectedRevenue,
      grossOrderValue: summary.grossOrderValue,
      totalOrders: summary.totalOrders,
      completedOrders: summary.completedOrders,
      cancelledOrders: summary.cancelledOrders,
      totalCustomers,
      newCustomers,
      productsSold: itemsSummary[0]?.productsSold || 0,
      avgOrderValue:
        summary.completedOrders > 0
          ? Math.round(summary.grossOrderValue / summary.completedOrders)
          : 0,
      previousPeriodGross: previousRevenue,
      salesGrowthPercent,
    },
    recentSales: recentOrders.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      customerName: o.customer?.name || 'Customer',
      city: o.customer?.city || '',
      total: o.total,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      createdAt: o.createdAt,
    })),
    filterOptions,
  };
};

export const getSalesReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch } = await buildMatchContext(query);

  const groupByPeriod = (format: string): PipelineStage[] => [
    { $match: orderMatch },
    {
      $group: {
        _id: {
          $dateToString: { format, date: '$createdAt', timezone: 'Asia/Kolkata' },
        },
        orders: { $sum: 1 },
        completedOrders: {
          $sum: {
            $cond: [
              { $not: { $in: ['$orderStatus', ['Cancelled', 'Returned']] } },
              1,
              0,
            ],
          },
        },
        grossRevenue: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR },
        collectedRevenue: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        period: '$_id',
        orders: 1,
        completedOrders: 1,
        grossRevenue: 1,
        collectedRevenue: 1,
      },
    },
  ];

  const [daily, weekly, monthly, yearly, byPaymentMethod, byOrderStatus] =
    await Promise.all([
      Order.aggregate(groupByPeriod('%Y-%m-%d')),
      Order.aggregate(groupByPeriod('%Y-W%V')),
      Order.aggregate(groupByPeriod('%Y-%m')),
      Order.aggregate(groupByPeriod('%Y')),
      Order.aggregate([
        { $match: orderMatch },
        {
          $group: {
            _id: '$paymentMethod',
            orders: { $sum: 1 },
            grossRevenue: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR },
            collectedRevenue: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
          },
        },
        {
          $project: {
            _id: 0,
            paymentMethod: '$_id',
            orders: 1,
            grossRevenue: 1,
            collectedRevenue: 1,
          },
        },
      ]),
      Order.aggregate([
        { $match: orderMatch },
        {
          $group: {
            _id: '$orderStatus',
            orders: { $sum: 1 },
            grossRevenue: { $sum: '$total' },
          },
        },
        { $sort: { orders: -1 } },
        {
          $project: {
            _id: 0,
            orderStatus: '$_id',
            orders: 1,
            grossRevenue: 1,
          },
        },
      ]),
    ]);

  return { daily, weekly, monthly, yearly, byPaymentMethod, byOrderStatus };
};

export const getProductReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch, allowedProductIds } = await buildMatchContext(query);

  const productFilter: Record<string, unknown> = {};
  if (query.category) productFilter.category = query.category;
  if (allowedProductIds) productFilter.productId = { $in: [...allowedProductIds] };

  const [allProducts, salesAgg] = await Promise.all([
    Product.find(productFilter)
      .select('productId sku name category brand vehicleType price mrp inStock')
      .lean(),
    Order.aggregate([
      {
        $match: {
          ...orderMatch,
          orderStatus: { $nin: ['Cancelled', 'Returned'] },
        },
      },
      { $unwind: '$items' },
      ...(allowedProductIds
        ? [{ $match: { 'items.productId': { $in: [...allowedProductIds] } } }]
        : []),
      {
        $group: {
          _id: '$items.productId',
          unitsSold: { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
          orderIds: { $addToSet: '$_id' },
        },
      },
    ]),
  ]);

  const salesMap = new Map(
    salesAgg.map((s) => [
      String(s._id),
      {
        unitsSold: s.unitsSold as number,
        revenue: s.revenue as number,
        orderCount: (s.orderIds as unknown[]).length,
      },
    ]),
  );

  const performance = allProducts
    .map((p) => {
      const stat = salesMap.get(p.productId) || {
        unitsSold: 0,
        revenue: 0,
        orderCount: 0,
      };
      return {
        productId: p.productId,
        sku: p.sku || p.productId.toUpperCase(),
        name: p.name,
        category: p.category,
        brand: p.brand || 'Optional Motors',
        vehicleType: p.vehicleType || 'Universal',
        price: p.price,
        mrp: p.mrp || p.price,
        inStock: p.inStock,
        unitsSold: stat.unitsSold,
        revenue: stat.revenue,
        orderCount: stat.orderCount,
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold);

  const bestSelling = performance.slice(0, 5);
  const leastSelling = [...performance]
    .sort((a, b) => a.unitsSold - b.unitsSold || a.revenue - b.revenue)
    .slice(0, 5);
  const outOfStock = performance.filter((p) => !p.inStock);

  return {
    totalProducts: performance.length,
    outOfStockCount: outOfStock.length,
    stockQuantityTracked: false,
    performance,
    bestSelling,
    leastSelling,
    outOfStock,
  };
};

export const getCustomerReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch, range } = await buildMatchContext(query);

  const [customers, orderStats] = await Promise.all([
    User.find({ roleCode: 0, isVerified: true })
      .select('_id name email phone isVerified accountStatus createdAt lastLoginAt')
      .sort({ createdAt: -1 })
      .lean(),
    Order.aggregate([
      {
        $match: {
          ...orderMatch,
          userId: { $ne: null },
        },
      },
      {
        $group: {
          _id: '$userId',
          totalOrders: { $sum: 1 },
          completedOrders: {
            $sum: {
              $cond: [
                { $not: { $in: ['$orderStatus', ['Cancelled', 'Returned']] } },
                1,
                0,
              ],
            },
          },
          totalSpent: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR },
          collectedSpent: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
          lastOrderAt: { $max: '$createdAt' },
        },
      },
    ]),
  ]);

  const statMap = new Map(
    orderStats.map((s) => [
      String(s._id),
      {
        totalOrders: s.totalOrders as number,
        completedOrders: s.completedOrders as number,
        totalSpent: s.totalSpent as number,
        collectedSpent: s.collectedSpent as number,
        lastOrderAt: s.lastOrderAt as Date,
      },
    ]),
  );

  const rows = customers
    .map((u) => {
      const id = String(u._id);
      const stat = statMap.get(id) || {
        totalOrders: 0,
        completedOrders: 0,
        totalSpent: 0,
        collectedSpent: 0,
        lastOrderAt: null,
      };
      return {
        id,
        name: u.name,
        email: u.email,
        phone: u.phone || '—',
        isVerified: u.isVerified,
        accountStatus: u.accountStatus,
        createdAt: u.createdAt,
        totalOrders: stat.totalOrders,
        completedOrders: stat.completedOrders,
        totalSpent: stat.totalSpent,
        collectedSpent: stat.collectedSpent,
        lastOrderAt: stat.lastOrderAt,
      };
    })
    .filter((row) => !query.customerId || row.id === query.customerId)
    .sort((a, b) => b.totalSpent - a.totalSpent || b.totalOrders - a.totalOrders);

  const newRegistrations = customers.filter((u) => {
    if (!range.start && !range.end) return true;
    const t = u.createdAt.getTime();
    if (range.start && t < range.start.getTime()) return false;
    if (range.end && t > range.end.getTime()) return false;
    return true;
  }).length;

  return {
    totalCustomers: rows.length,
    newRegistrations,
    repeatCustomersCount: rows.filter((r) => r.completedOrders >= 2).length,
    inactiveCustomersCount: rows.filter((r) => r.totalOrders === 0).length,
    topSpending: rows.slice(0, 10),
    customers: rows,
  };
};

export const getCustomerOrderHistoryReport = async (customerId: string) => {
  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid customer ID');
  }
  const customer = await User.findById(customerId)
    .select('_id name email phone isVerified accountStatus createdAt')
    .lean<IUser | null>();
  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Customer not found');
  }
  const orders = await Order.find({ userId: customer._id })
    .sort({ createdAt: -1 })
    .select('orderNumber total paymentMethod paymentStatus orderStatus items createdAt')
    .lean<IOrder[]>();

  return {
    customer: {
      id: String(customer._id),
      name: customer.name,
      email: customer.email,
      phone: customer.phone || '—',
      isVerified: customer.isVerified,
      accountStatus: customer.accountStatus,
      createdAt: customer.createdAt,
    },
    orders: orders.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      itemCount: o.items.reduce((sum, i) => sum + i.qty, 0),
      total: o.total,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      createdAt: o.createdAt,
    })),
  };
};

export const getCategoryReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch, allowedProductIds } = await buildMatchContext(query);

  const [products, itemSales] = await Promise.all([
    Product.find(query.category ? { category: query.category } : {})
      .select('productId category')
      .lean(),
    Order.aggregate([
      {
        $match: {
          ...orderMatch,
          orderStatus: { $nin: ['Cancelled', 'Returned'] },
        },
      },
      { $unwind: '$items' },
      ...(allowedProductIds
        ? [{ $match: { 'items.productId': { $in: [...allowedProductIds] } } }]
        : []),
      {
        $group: {
          _id: '$items.productId',
          unitsSold: { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
          orderIds: { $addToSet: '$_id' },
        },
      },
    ]),
  ]);

  const productToCategory = new Map(products.map((p) => [p.productId, p.category]));
  const catMap = new Map<
    string,
    { category: string; productCount: number; unitsSold: number; revenue: number; orderIds: Set<string> }
  >();

  for (const p of products) {
    const existing = catMap.get(p.category) || {
      category: p.category,
      productCount: 0,
      unitsSold: 0,
      revenue: 0,
      orderIds: new Set<string>(),
    };
    existing.productCount += 1;
    catMap.set(p.category, existing);
  }

  for (const s of itemSales) {
    const category = productToCategory.get(String(s._id));
    if (!category) continue;
    const entry = catMap.get(category);
    if (!entry) continue;
    entry.unitsSold += s.unitsSold as number;
    entry.revenue += s.revenue as number;
    for (const oid of s.orderIds as unknown[]) {
      entry.orderIds.add(String(oid));
    }
  }

  const categories = [...catMap.values()]
    .map((c) => ({
      category: c.category,
      productCount: c.productCount,
      unitsSold: c.unitsSold,
      revenue: c.revenue,
      orderCount: c.orderIds.size,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold);

  return {
    bestSellingCategory: categories[0] || null,
    categories,
  };
};

export const getOrderReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch } = await buildMatchContext(query);

  const [statusAgg, totalCount] = await Promise.all([
    Order.aggregate([
      { $match: orderMatch },
      {
        $group: {
          _id: '$orderStatus',
          count: { $sum: 1 },
          amount: { $sum: '$total' },
        },
      },
      { $sort: { count: -1 } },
      { $project: { _id: 0, status: '$_id', count: 1, amount: 1 } },
    ]),
    Order.countDocuments(orderMatch),
  ]);

  const statusMap = new Map(statusAgg.map((s) => [s.status as string, s.count as number]));
  const delivered = statusMap.get('Delivered') || 0;
  const cancelled = statusMap.get('Cancelled') || 0;
  const activeOrders = Math.max(0, totalCount - cancelled);

  return {
    totalOrders: totalCount,
    pending: statusMap.get('Pending') || 0,
    confirmed: statusMap.get('Confirmed') || 0,
    processing: statusMap.get('Processing') || 0,
    shipped: statusMap.get('Shipped') || 0,
    delivered,
    cancelled,
    fulfillmentRatePercent:
      activeOrders > 0 ? Number(((delivered / activeOrders) * 100).toFixed(1)) : 0,
    distribution: statusAgg,
  };
};

export const getPaymentReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch } = await buildMatchContext(query);

  const [byMethodAndStatus, summaryAgg] = await Promise.all([
    Order.aggregate([
      { $match: orderMatch },
      {
        $group: {
          _id: { method: '$paymentMethod', status: '$paymentStatus' },
          orders: { $sum: 1 },
          amount: { $sum: '$total' },
        },
      },
      {
        $project: {
          _id: 0,
          paymentMethod: '$_id.method',
          paymentStatus: '$_id.status',
          orders: 1,
          amount: 1,
        },
      },
      { $sort: { paymentMethod: 1, paymentStatus: 1 } },
    ]),
    Order.aggregate([
      { $match: orderMatch },
      {
        $group: {
          _id: '$paymentMethod',
          totalOrders: { $sum: 1 },
          totalAmount: { $sum: '$total' },
          collectedAmount: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
          paidOrders: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, 1, 0] },
          },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'Pending'] }, 1, 0] },
          },
          failedOrders: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'Failed'] }, 1, 0] },
          },
          refundedOrders: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'Refunded'] }, 1, 0] },
          },
        },
      },
      { $project: { _id: 0, paymentMethod: '$_id', totalOrders: 1, totalAmount: 1, collectedAmount: 1, paidOrders: 1, pendingOrders: 1, failedOrders: 1, refundedOrders: 1 } },
    ]),
  ]);

  return {
    byMethod: summaryAgg,
    breakdown: byMethodAndStatus,
  };
};

export const getCatalogReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch } = await buildMatchContext(query);

  const catalogFilter: Record<string, unknown> = { type: 'catalogs' };
  if (query.catalogId && mongoose.Types.ObjectId.isValid(query.catalogId)) {
    catalogFilter._id = new mongoose.Types.ObjectId(query.catalogId);
  }

  const [catalogs, itemSales] = await Promise.all([
    MasterRecord.find(catalogFilter).sort({ sortOrder: 1, title: 1 }).lean<IMasterRecord[]>(),
    Order.aggregate([
      {
        $match: {
          ...orderMatch,
          orderStatus: { $nin: ['Cancelled', 'Returned'] },
        },
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          unitsSold: { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
          orderIds: { $addToSet: '$_id' },
        },
      },
    ]),
  ]);

  const itemMap = new Map(
    itemSales.map((s) => [
      String(s._id),
      {
        unitsSold: s.unitsSold as number,
        revenue: s.revenue as number,
        orderIds: (s.orderIds as unknown[]).map(String),
      },
    ]),
  );

  const rows = catalogs
    .map((cat) => {
      const productIds = Array.isArray(cat.data?.productIds)
        ? cat.data.productIds.filter((id): id is string => typeof id === 'string')
        : [];
      let unitsSold = 0;
      let revenue = 0;
      const orderIds = new Set<string>();
      for (const pid of productIds) {
        const stat = itemMap.get(pid);
        if (!stat) continue;
        unitsSold += stat.unitsSold;
        revenue += stat.revenue;
        stat.orderIds.forEach((oid) => orderIds.add(oid));
      }
      return {
        id: String(cat._id),
        code: cat.code || '',
        title: cat.title,
        productCount: productIds.length,
        unitsSold,
        revenue,
        orderCount: orderIds.size,
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold);

  return {
    bestPerformingCatalog: rows[0] || null,
    catalogs: rows,
  };
};

export const getVehicleReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch, allowedProductIds } = await buildMatchContext(query);

  const [products, itemSales] = await Promise.all([
    Product.find().select('productId vehicleType compatibleModels').lean<IProduct[]>(),
    Order.aggregate([
      {
        $match: {
          ...orderMatch,
          orderStatus: { $nin: ['Cancelled', 'Returned'] },
        },
      },
      { $unwind: '$items' },
      ...(allowedProductIds
        ? [{ $match: { 'items.productId': { $in: [...allowedProductIds] } } }]
        : []),
      {
        $group: {
          _id: '$items.productId',
          unitsSold: { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
        },
      },
    ]),
  ]);

  const prodMap = new Map(products.map((p) => [p.productId, p]));
  const vehicleTypeMap = new Map<
    string,
    { vehicleType: string; productCount: number; unitsSold: number; revenue: number }
  >();
  const modelMap = new Map<
    string,
    { model: string; unitsSold: number; revenue: number }
  >();

  for (const p of products) {
    const vt = p.vehicleType || 'Universal';
    const entry = vehicleTypeMap.get(vt) || {
      vehicleType: vt,
      productCount: 0,
      unitsSold: 0,
      revenue: 0,
    };
    entry.productCount += 1;
    vehicleTypeMap.set(vt, entry);
  }

  for (const s of itemSales) {
    const p = prodMap.get(String(s._id));
    if (!p) continue;
    const vt = p.vehicleType || 'Universal';
    const vEntry = vehicleTypeMap.get(vt);
    if (vEntry) {
      vEntry.unitsSold += s.unitsSold as number;
      vEntry.revenue += s.revenue as number;
    }

    const models = (p.compatibleModels || '')
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);
    for (const model of models) {
      const mEntry = modelMap.get(model) || { model, unitsSold: 0, revenue: 0 };
      mEntry.unitsSold += s.unitsSold as number;
      mEntry.revenue += s.revenue as number;
      modelMap.set(model, mEntry);
    }
  }

  return {
    byVehicleType: [...vehicleTypeMap.values()].sort((a, b) => b.revenue - a.revenue),
    byCompatibility: [...modelMap.values()]
      .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
      .slice(0, 12),
  };
};

export const getLocationReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch } = await buildMatchContext(query);

  const [byState, byCity, byPin] = await Promise.all([
    Order.aggregate([
      { $match: orderMatch },
      {
        $group: {
          _id: '$customer.state',
          orders: { $sum: 1 },
          grossRevenue: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR },
          collectedRevenue: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
        },
      },
      { $sort: { grossRevenue: -1, orders: -1 } },
      { $project: { _id: 0, state: '$_id', orders: 1, grossRevenue: 1, collectedRevenue: 1 } },
    ]),
    Order.aggregate([
      { $match: orderMatch },
      {
        $group: {
          _id: { city: '$customer.city', state: '$customer.state' },
          orders: { $sum: 1 },
          grossRevenue: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR },
          collectedRevenue: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
        },
      },
      { $sort: { grossRevenue: -1, orders: -1 } },
      {
        $project: {
          _id: 0,
          city: '$_id.city',
          state: '$_id.state',
          orders: 1,
          grossRevenue: 1,
          collectedRevenue: 1,
        },
      },
    ]),
    Order.aggregate([
      { $match: orderMatch },
      {
        $group: {
          _id: { pin: '$customer.pin', city: '$customer.city', state: '$customer.state' },
          orders: { $sum: 1 },
          grossRevenue: { $sum: GROSS_ACTIVE_ORDER_REVENUE_EXPR },
        },
      },
      { $sort: { orders: -1, grossRevenue: -1 } },
      { $limit: 20 },
      {
        $project: {
          _id: 0,
          pin: '$_id.pin',
          city: '$_id.city',
          state: '$_id.state',
          orders: 1,
          grossRevenue: 1,
        },
      },
    ]),
  ]);

  return { byState, byCity, byPin };
};

export const getProfitDiscountReport = async (query: Partial<ReportFilterQuery>) => {
  const { orderMatch, allowedProductIds } = await buildMatchContext(query);

  const [orderAgg, products, itemAgg] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          ...orderMatch,
          orderStatus: { $nin: ['Cancelled', 'Returned'] },
        },
      },
      {
        $group: {
          _id: null,
          grossRevenue: { $sum: '$total' },
          collectedRevenue: { $sum: COLLECTED_ORDER_REVENUE_EXPR },
          orderLevelDiscounts: { $sum: { $ifNull: ['$discount', 0] } },
          shippingTotal: { $sum: { $ifNull: ['$shipping', 0] } },
        },
      },
    ]),
    Product.find().select('productId mrp price').lean(),
    Order.aggregate([
      {
        $match: {
          ...orderMatch,
          orderStatus: { $nin: ['Cancelled', 'Returned'] },
        },
      },
      { $unwind: '$items' },
      ...(allowedProductIds
        ? [{ $match: { 'items.productId': { $in: [...allowedProductIds] } } }]
        : []),
      {
        $group: {
          _id: '$items.productId',
          unitsSold: { $sum: '$items.qty' },
          sellingTotal: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
        },
      },
    ]),
  ]);

  const mrpMap = new Map(products.map((p) => [p.productId, p.mrp || p.price]));
  let catalogMrpTotal = 0;
  let itemSellingTotal = 0;
  for (const row of itemAgg) {
    const mrp = mrpMap.get(String(row._id)) || 0;
    catalogMrpTotal += mrp * (row.unitsSold as number);
    itemSellingTotal += row.sellingTotal as number;
  }
  const catalogDiscounts = Math.max(0, catalogMrpTotal - itemSellingTotal);
  const orderDiscounts = orderAgg[0]?.orderLevelDiscounts || 0;

  return {
    grossRevenue: orderAgg[0]?.grossRevenue || 0,
    collectedRevenue: orderAgg[0]?.collectedRevenue || 0,
    shippingTotal: orderAgg[0]?.shippingTotal || 0,
    catalogMrpValue: catalogMrpTotal,
    catalogDiscounts,
    orderLevelDiscounts: orderDiscounts,
    totalDiscounts: catalogDiscounts + orderDiscounts,
    costTrackingAvailable: false,
    productCost: null,
    grossProfit: null,
    note: 'Product cost snapshots are not stored on products/orders, so Gross Profit is omitted rather than estimated.',
  };
};

export const getRegistrationReport = async (query: Partial<ReportFilterQuery>) => {
  const range = resolveDateRange(query);
  const match: Record<string, unknown> = { roleCode: 0, isVerified: true };
  if (range.start || range.end) {
    const createdAt: Record<string, Date> = {};
    if (range.start) createdAt.$gte = range.start;
    if (range.end) createdAt.$lte = range.end;
    match.createdAt = createdAt;
  }

  const [daily, monthly, counts] = await Promise.all([
    User.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' },
          },
          registrations: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, period: '$_id', registrations: 1 } },
    ]),
    User.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'Asia/Kolkata' },
          },
          registrations: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, period: '$_id', registrations: 1 } },
    ]),
    User.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          verified: { $sum: { $cond: ['$isVerified', 1, 0] } },
          unverified: { $sum: { $cond: ['$isVerified', 0, 1] } },
        },
      },
    ]),
  ]);

  const c = counts[0] || { total: 0, verified: 0, unverified: 0 };
  return {
    totalRegistrations: c.total,
    verifiedCustomers: c.verified,
    unverifiedCustomers: c.unverified,
    daily,
    monthly,
  };
};

export const getReviewReport = async () => {
  const [reviews, agg] = await Promise.all([
    Review.find().sort({ rating: -1, createdAt: -1 }).lean(),
    Review.aggregate([
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: '$rating' },
          fiveStarReviews: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
          lowRatedReviews: { $sum: { $cond: [{ $lte: ['$rating', 2] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const summary = agg[0] || {
    totalReviews: 0,
    averageRating: 0,
    fiveStarReviews: 0,
    lowRatedReviews: 0,
  };

  return {
    totalReviews: summary.totalReviews,
    averageRating: Number((summary.averageRating || 0).toFixed(2)),
    fiveStarReviews: summary.fiveStarReviews,
    lowRatedReviews: summary.lowRatedReviews,
    productLinkingAvailable: false,
    reviews: reviews.map((r) => ({
      id: String(r._id),
      author: r.author,
      vehicle: r.vehicle,
      city: r.city,
      rating: r.rating,
      quote: r.quote,
      verified: r.verified,
    })),
  };
};
