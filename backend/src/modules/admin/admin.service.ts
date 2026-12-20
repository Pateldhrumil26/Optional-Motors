import httpStatus from 'http-status';
import mongoose from 'mongoose';
import {
  Order,
  type OrderStatus,
  type PaymentStatus,
} from '@/modules/orders/order.model';
import { Product } from '@/modules/products/product.model';
import { Address } from '@/modules/users/address.model';
import { User } from '@/modules/users/user.model';
import { ApiError } from '@/shared/utils/ApiError';

const getLastSixMonths = () => {
  const months: Array<{ key: string; label: string; year: number; month: number }> = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    months.push({ key, label, year, month });
  }
  return months;
};

export const getDashboardData = async () => {
  const months = getLastSixMonths();
  const sixMonthsAgo = new Date(months[0].year, months[0].month - 1, 1);

  const [
    totalCustomers,
    totalProducts,
    orderStatsAgg,
    monthlyOrdersAgg,
    monthlyCustomersAgg,
    bestSellingAgg,
    recentOrders,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer', isVerified: true }),
    Product.countDocuments(),
    Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'Pending'] }, 1, 0] },
          },
          processingOrders: {
            $sum: {
              $cond: [
                { $in: ['$orderStatus', ['Confirmed', 'Processing', 'Packed']] },
                1,
                0,
              ],
            },
          },
          shippedOrders: {
            $sum: {
              $cond: [
                { $in: ['$orderStatus', ['Shipped', 'Out for Delivery']] },
                1,
                0,
              ],
            },
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'Delivered'] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: {
              $cond: [
                { $in: ['$orderStatus', ['Cancelled', 'Returned']] },
                1,
                0,
              ],
            },
          },
          totalSalesRevenue: {
            $sum: {
              $cond: [
                { $not: [{ $in: ['$orderStatus', ['Cancelled', 'Returned']] }] },
                '$total',
                0,
              ],
            },
          },
        },
      },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          orders: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [
                { $not: [{ $in: ['$orderStatus', ['Cancelled', 'Returned']] }] },
                '$total',
                0,
              ],
            },
          },
        },
      },
    ]),
    User.aggregate([
      {
        $match: {
          role: 'customer',
          isVerified: true,
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $nin: ['Cancelled', 'Returned'] } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          totalQty: { $sum: '$items.qty' },
          totalRevenue: {
            $sum: { $multiply: ['$items.price', '$items.qty'] },
          },
        },
      },
      { $sort: { totalQty: -1, totalRevenue: -1 } },
      { $limit: 5 },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5),
  ]);

  const orderStats = orderStatsAgg[0] || {
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalSalesRevenue: 0,
  };

  const ordersByMonthMap = new Map(
    monthlyOrdersAgg.map((m) => [
      `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
      { orders: m.orders as number, revenue: m.revenue as number },
    ]),
  );

  const customersByMonthMap = new Map(
    monthlyCustomersAgg.map((m) => [
      `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
      m.count as number,
    ]),
  );

  const monthlySales = months.map((m) => {
    const entry = ordersByMonthMap.get(m.key);
    return {
      month: m.key,
      label: m.label,
      revenue: entry?.revenue || 0,
      orders: entry?.orders || 0,
    };
  });

  const monthlyCustomers = months.map((m) => ({
    month: m.key,
    label: m.label,
    count: customersByMonthMap.get(m.key) || 0,
  }));

  const bestSellingProducts = bestSellingAgg.map((p) => ({
    productId: p._id as string,
    name: p.name as string,
    totalQty: p.totalQty as number,
    totalRevenue: p.totalRevenue as number,
  }));

  return {
    stats: {
      totalCustomers,
      totalProducts,
      totalOrders: orderStats.totalOrders,
      pendingOrders: orderStats.pendingOrders,
      processingOrders: orderStats.processingOrders,
      shippedOrders: orderStats.shippedOrders,
      deliveredOrders: orderStats.deliveredOrders,
      cancelledOrders: orderStats.cancelledOrders,
      totalSalesRevenue: orderStats.totalSalesRevenue,
    },
    charts: {
      monthlySales,
      monthlyCustomers,
      bestSellingProducts,
    },
    recentOrders: recentOrders.map((o) => o.toJSON()),
  };
};

export const listCustomers = async (params: {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: string;
}) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 10));
  const skip = (page - 1) * limit;

  const match: Record<string, unknown> = { role: 'customer', isVerified: true };
  if (params.status === 'active' || params.status === 'blocked') {
    match.accountStatus = params.status;
  }
  if (params.q && params.q.trim()) {
    const regex = new RegExp(params.q.trim(), 'i');
    match.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const sortFieldMap: Record<string, string> = {
    createdAt: 'createdAt',
    name: 'name',
    totalOrders: 'totalOrders',
    totalSpent: 'totalSpent',
  };
  const sortField = sortFieldMap[params.sortBy || 'createdAt'] || 'createdAt';
  const sortDir = params.sortOrder === 'asc' ? 1 : -1;

  const [aggResult, total] = await Promise.all([
    User.aggregate([
      { $match: match },
      {
        $lookup: {
          from: 'orders',
          let: { uid: '$_id', uemail: '$email' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $or: [
                    { $eq: ['$userId', '$$uid'] },
                    {
                      $and: [
                        { $eq: ['$userId', null] },
                        { $eq: ['$customer.email', '$$uemail'] },
                      ],
                    },
                  ],
                },
              },
            },
            {
              $project: {
                total: 1,
                orderStatus: 1,
              },
            },
          ],
          as: 'customerOrders',
        },
      },
      {
        $addFields: {
          totalOrders: { $size: '$customerOrders' },
          totalSpent: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$customerOrders',
                    as: 'ord',
                    cond: {
                      $not: [
                        {
                          $in: ['$$ord.orderStatus', ['Cancelled', 'Returned']],
                        },
                      ],
                    },
                  },
                },
                as: 'validOrd',
                in: '$$validOrd.total',
              },
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          id: { $toString: '$_id' },
          name: 1,
          email: 1,
          phone: { $ifNull: ['$phone', ''] },
          role: 1,
          isVerified: 1,
          accountStatus: 1,
          lastLoginAt: 1,
          createdAt: 1,
          totalOrders: 1,
          totalSpent: 1,
        },
      },
      { $sort: { [sortField]: sortDir, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]),
    User.countDocuments(match),
  ]);

  return {
    items: aggResult,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getCustomerDetails = async (customerId: string) => {
  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid customer ID');
  }

  const user = await User.findById(customerId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Customer not found');
  }

  const [orders, addresses] = await Promise.all([
    Order.find({
      $or: [
        { userId: user._id },
        { userId: null, 'customer.email': user.email },
      ],
    }).sort({ createdAt: -1 }),
    Address.find({ userId: user._id }).sort({ isDefault: -1, createdAt: -1 }),
  ]);

  const totalOrders = orders.length;
  const totalSpent = orders
    .filter((o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Returned')
    .reduce((sum, o) => sum + o.total, 0);

  return {
    customer: {
      ...user.toJSON(),
      totalOrders,
      totalSpent,
    },
    addresses: addresses.map((a) => a.toJSON()),
    orders: orders.map((o) => o.toJSON()),
  };
};

export const updateCustomerStatus = async (
  customerId: string,
  accountStatus: 'active' | 'blocked',
  adminId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid customer ID');
  }
  if (customerId === adminId) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'You cannot change your own admin account status',
    );
  }

  const user = await User.findById(customerId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Customer not found');
  }
  if (user.role === 'admin') {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Cannot modify another admin account status',
    );
  }

  user.accountStatus = accountStatus;
  await user.save();

  return user.toJSON();
};

export const getCustomerOrders = async (customerId: string) => {
  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid customer ID');
  }
  const user = await User.findById(customerId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Customer not found');
  }

  const orders = await Order.find({
    $or: [{ userId: user._id }, { userId: null, 'customer.email': user.email }],
  }).sort({ createdAt: -1 });

  return orders.map((o) => o.toJSON());
};

export const listAdminOrders = async (params: {
  page?: number;
  limit?: number;
  q?: string;
  orderStatus?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  dateFrom?: string;
  dateTo?: string;
  userId?: string;
}) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 15));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (params.orderStatus && params.orderStatus !== 'All') {
    filter.orderStatus = params.orderStatus;
  }
  if (params.paymentMethod && params.paymentMethod !== 'All') {
    filter.paymentMethod = params.paymentMethod;
  }
  if (params.paymentStatus && params.paymentStatus !== 'All') {
    filter.paymentStatus = params.paymentStatus;
  }
  if (
    (!params.paymentStatus || params.paymentStatus === 'All') &&
    (!params.orderStatus || params.orderStatus === 'All')
  ) {
    filter.$nor = [{ paymentMethod: 'RAZORPAY', paymentStatus: 'Pending' }];
  }
  if (params.userId && mongoose.Types.ObjectId.isValid(params.userId)) {
    filter.userId = new mongoose.Types.ObjectId(params.userId);
  }
  if (params.dateFrom || params.dateTo) {
    const createdAtFilter: Record<string, Date> = {};
    if (params.dateFrom) createdAtFilter.$gte = new Date(params.dateFrom);
    if (params.dateTo) {
      const end = new Date(params.dateTo);
      end.setHours(23, 59, 59, 999);
      createdAtFilter.$lte = end;
    }
    filter.createdAt = createdAtFilter;
  }
  if (params.q && params.q.trim()) {
    const regex = new RegExp(params.q.trim(), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'customer.name': regex },
      { 'customer.email': regex },
      { 'customer.mobile': regex },
      { 'shippingDetails.trackingId': regex },
      { 'shippingDetails.awbCode': regex },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return {
    items: orders.map((o) => o.toJSON()),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getAdminOrderById = async (orderId: string) => {
  const isObjectId = mongoose.Types.ObjectId.isValid(orderId);
  const order = isObjectId
    ? await Order.findById(orderId)
    : await Order.findOne({ orderNumber: orderId.toUpperCase() });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }
  return order.toJSON();
};

export const updateAdminOrderStatus = async (
  orderId: string,
  payload: {
    orderStatus: OrderStatus;
    paymentStatus?: PaymentStatus;
    trackingId?: string;
    note?: string;
  },
  adminId: string,
) => {
  const isObjectId = mongoose.Types.ObjectId.isValid(orderId);
  const order = isObjectId
    ? await Order.findById(orderId)
    : await Order.findOne({ orderNumber: orderId.toUpperCase() });

  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
  }

  if (order.orderStatus === 'Delivered' && payload.orderStatus === 'Cancelled') {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Delivered orders cannot be cancelled; mark as Returned instead.',
    );
  }

  const prevTrackingId =
    order.shippingDetails?.trackingId || order.shippingDetails?.awbCode || '';
  const trimmedTrackingId =
    payload.trackingId !== undefined ? payload.trackingId.trim() : undefined;

  order.orderStatus = payload.orderStatus;
  order.status = payload.orderStatus;

  if (payload.paymentStatus) {
    order.paymentStatus = payload.paymentStatus;
  } else if (
    payload.orderStatus === 'Delivered' &&
    order.paymentMethod === 'COD' &&
    order.paymentStatus === 'Pending'
  ) {
    order.paymentStatus = 'Paid';
  }

  const trackingChanged =
    trimmedTrackingId !== undefined &&
    trimmedTrackingId.length > 0 &&
    trimmedTrackingId !== prevTrackingId;

  const autoNote =
    payload.note ||
    (trackingChanged
      ? `Status updated to ${payload.orderStatus} (Tracking ID: ${trimmedTrackingId})`
      : `Status updated to ${payload.orderStatus} by admin`);

  order.statusHistory.push({
    status: payload.orderStatus,
    note: autoNote,
    updatedBy: adminId,
    updatedAt: new Date(),
  });

  if (trimmedTrackingId !== undefined || order.shippingDetails) {
    if (!order.shippingDetails) {
      order.shippingDetails = { trackingHistory: [] };
    }

    if (trimmedTrackingId !== undefined) {
      if (trimmedTrackingId.length > 0) {
        order.shippingDetails.trackingId = trimmedTrackingId;
        order.shippingDetails.awbCode = trimmedTrackingId;
      } else {
        order.shippingDetails.trackingId = undefined;
        if (!order.shippingDetails.shipmentId) {
          order.shippingDetails.awbCode = undefined;
        }
      }
    }

    const trackingLabelMap: Partial<Record<OrderStatus, string>> = {
      Confirmed: 'Order Placed',
      Processing: 'Shipment Created',
      Packed: 'Ready to Ship',
      Shipped: 'In Transit',
      'Out for Delivery': 'Out for Delivery',
      Delivered: 'Delivered',
      Cancelled: 'Cancelled',
      Returned: 'RTO / Returned',
    };
    const nextTrackingLabel = trackingLabelMap[payload.orderStatus];
    if (nextTrackingLabel) {
      order.shippingDetails.trackingStatus = nextTrackingLabel;
      order.shippingDetails.trackingHistory = [
        ...(order.shippingDetails.trackingHistory || []),
        {
          status: nextTrackingLabel,
          activity: autoNote,
          date: new Date(),
          eventKey: `admin-${payload.orderStatus}-${Date.now()}`,
        },
      ];
    }
  }

  await order.save();
  return order.toJSON();
};
