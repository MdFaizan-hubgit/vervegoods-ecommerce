const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    revenueAgg,
    statusCounts,
    totalProducts,
    lowStockProducts,
    outOfStockCount,
    totalCategories,
    totalCustomers,
    recentOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totals.total' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$totals.total' },
        },
      },
    ]),
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 }, revenue: { $sum: '$totals.total' } } },
    ]),
    Product.countDocuments({}),
    Product.find({ stock: { $lte: 5 }, status: { $ne: 'archived' } })
      .populate('categoryId', 'name')
      .sort({ stock: 1 })
      .limit(8),
    Product.countDocuments({ stock: 0, status: { $ne: 'archived' } }),
    Category.countDocuments({}),
    User.countDocuments({ role: 'customer' }),
    Order.find({})
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  const statusMap = {
    Placed: 0,
    Confirmed: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  statusCounts.forEach((s) => {
    statusMap[s._id] = s.count;
  });

  const allOrdersCount = Object.values(statusMap).reduce((sum, n) => sum + n, 0);

  res.json({
    success: true,
    stats: {
      totalRevenue: Number((revenueAgg[0]?.totalRevenue || 0).toFixed(2)),
      avgOrderValue: Number((revenueAgg[0]?.avgOrderValue || 0).toFixed(2)),
      totalOrders: allOrdersCount,
      pendingOrders: statusMap.Placed + statusMap.Confirmed,
      deliveredOrders: statusMap.Delivered,
      cancelledOrders: statusMap.Cancelled,
      totalProducts,
      lowStockCount: lowStockProducts.length,
      outOfStockCount,
      totalCategories,
      totalCustomers,
    },
    ordersByStatus: statusCounts.map((s) => ({
      status: s._id,
      count: s.count,
      revenue: Number(s.revenue.toFixed(2)),
    })),
    lowStockProducts,
    recentOrders,
  });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 15 } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.orderStatus = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'addressSnapshot.fullName': regex },
      { 'addressSnapshot.city': regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note } = req.body;
  const allowedStatuses = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

  if (!orderStatus || !allowedStatuses.includes(orderStatus)) {
    throw new AppError('Invalid order status provided.', 400);
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const previousStatus = order.orderStatus;

  if (previousStatus === 'Cancelled' && orderStatus !== 'Cancelled') {
    throw new AppError('A cancelled order cannot be reactivated.', 400);
  }

  // Restore stock if admin transitions a non-cancelled order to Cancelled
  if (orderStatus === 'Cancelled' && previousStatus !== 'Cancelled') {
    await Promise.all(
      order.itemsSnapshot.map((item) =>
        Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })
      )
    );
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
    }
  }

  order.orderStatus = orderStatus;
  if (
    paymentStatus &&
    ['Pending', 'Paid', 'Failed', 'Refunded'].includes(paymentStatus) &&
    orderStatus !== 'Cancelled'
  ) {
    order.paymentStatus = paymentStatus;
  } else if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'Paid';
  }

  order.statusHistory.push({
    status: orderStatus,
    note: note?.trim() || `Status updated from ${previousStatus} to ${orderStatus} by Admin.`,
    updatedBy: req.user._id,
  });

  await order.save();
  await order.populate('userId', 'name email');

  res.json({
    success: true,
    message: `Order ${order.orderNumber} updated to ${orderStatus}.`,
    order,
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).sort({ createdAt: -1 }).lean();
  const orderCounts = await Order.aggregate([
    {
      $group: {
        _id: '$userId',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$totals.total' },
      },
    },
  ]);

  const map = new Map(orderCounts.map((o) => [o._id.toString(), o]));

  const result = users.map((u) => {
    const metrics = map.get(u._id.toString()) || { orderCount: 0, totalSpent: 0 };
    return {
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      createdAt: u.createdAt,
      orderCount: metrics.orderCount,
      totalSpent: Number(metrics.totalSpent.toFixed(2)),
    };
  });

  res.json({
    success: true,
    users: result,
  });
});

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getUsers,
};
