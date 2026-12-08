const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Address = require('../models/Address');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomInt(1000, 9999);
  return `VG-${datePart}-${rand}`;
};

const createOrder = asyncHandler(async (req, res) => {
  const { addressId, shippingAddress, paymentMethod = 'MOCK_CARD', notes = '' } = req.body;

  // 1. Resolve delivery address snapshot
  let addressSnapshot;
  if (addressId) {
    const savedAddress = await Address.findById(addressId);
    if (!savedAddress || !savedAddress.userId.equals(req.user._id)) {
      throw new AppError('Selected delivery address was not found.', 404);
    }
    addressSnapshot = {
      label: savedAddress.label,
      fullName: savedAddress.fullName,
      phone: savedAddress.phone,
      street: savedAddress.street,
      apartment: savedAddress.apartment,
      city: savedAddress.city,
      state: savedAddress.state,
      postalCode: savedAddress.postalCode,
      country: savedAddress.country,
    };
  } else if (shippingAddress) {
    const { fullName, phone, street, city, state, postalCode, country, apartment, label } =
      shippingAddress;
    if (!fullName || !phone || !street || !city || !state || !postalCode) {
      throw new AppError('Please provide a complete delivery address.', 400);
    }
    addressSnapshot = {
      label: label?.trim() || 'Home',
      fullName: fullName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      apartment: apartment?.trim() || '',
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: country?.trim() || 'India',
    };
  } else {
    throw new AppError('A delivery address is required to place an order.', 400);
  }

  // 2. Load user's persistent cart
  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart || cart.items.length === 0) {
    throw new AppError('Your shopping cart is empty.', 400);
  }

  // 3. Validate stock and atomically decrement inventory with rollback on failure
  const decremented = [];
  const itemsSnapshot = [];
  let subtotal = 0;

  try {
    for (const item of cart.items) {
      const product = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          status: 'active',
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!product) {
        const current = await Product.findById(item.productId);
        const name = current?.name || 'Selected product';
        const avail = current?.stock ?? 0;
        throw new AppError(
          avail === 0
            ? `"${name}" is out of stock. Please update your cart.`
            : `Insufficient stock for "${name}". Only ${avail} unit(s) left.`,
          400
        );
      }

      decremented.push({ productId: product._id, quantity: item.quantity });

      const lineTotal = Number((product.price * item.quantity).toFixed(2));
      subtotal += lineTotal;

      itemsSnapshot.push({
        productId: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images[0] || '',
        price: product.price,
        quantity: item.quantity,
        variant: {
          color: item.variant?.color || '',
          size: item.variant?.size || '',
        },
        lineTotal,
      });
    }
  } catch (err) {
    // Roll back previously decremented stock
    await Promise.all(
      decremented.map((d) =>
        Product.updateOne({ _id: d.productId }, { $inc: { stock: d.quantity } })
      )
    );
    throw err;
  }

  subtotal = Number(subtotal.toFixed(2));
  const shipping = subtotal >= 999 ? 0 : 79;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    userId: req.user._id,
    addressSnapshot,
    itemsSnapshot,
    totals: { subtotal, shipping, tax, discount: 0, total },
    paymentMethod,
    paymentStatus: 'Pending',
    orderStatus: 'Placed',
    statusHistory: [
      {
        status: 'Placed',
        note: 'Order placed by customer.',
        updatedBy: req.user._id,
      },
    ],
    notes: notes.trim(),
  });

  // Clear cart after successful order creation
  cart.items = [];
  await cart.save();

  res.status(201).json({
    success: true,
    message: 'Order created. Proceed to complete payment.',
    order,
  });
});

const processMockPayment = asyncHandler(async (req, res) => {
  const { outcome = 'success', method } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  if (!order.userId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to pay for this order.', 403);
  }
  if (order.orderStatus === 'Cancelled') {
    throw new AppError('Cannot process payment for a cancelled order.', 400);
  }
  if (order.paymentStatus === 'Paid') {
    return res.json({
      success: true,
      message: 'This order has already been paid.',
      order,
    });
  }

  if (method && ['MOCK_CARD', 'MOCK_UPI', 'MOCK_NETBANKING', 'COD'].includes(method)) {
    order.paymentMethod = method;
  }

  const refCode = `SIM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  order.paymentRef = refCode;

  if (outcome === 'failed') {
    order.paymentStatus = 'Failed';
    order.statusHistory.push({
      status: order.orderStatus,
      note: `Sandbox payment simulation failed (${order.paymentMethod}, ref: ${refCode}).`,
      updatedBy: req.user._id,
    });
    await order.save();

    return res.status(402).json({
      success: false,
      message: 'Mock payment failed as simulated. You can retry payment.',
      order,
    });
  }

  if (order.paymentMethod === 'COD') {
    order.paymentStatus = 'Pending';
    if (order.orderStatus === 'Placed') {
      order.orderStatus = 'Confirmed';
      order.statusHistory.push({
        status: 'Confirmed',
        note: `Cash on Delivery confirmed (ref: ${refCode}).`,
        updatedBy: req.user._id,
      });
    }
  } else {
    order.paymentStatus = 'Paid';
    if (order.orderStatus === 'Placed') {
      order.orderStatus = 'Confirmed';
      order.statusHistory.push({
        status: 'Confirmed',
        note: `Sandbox payment succeeded via ${order.paymentMethod} (ref: ${refCode}).`,
        updatedBy: req.user._id,
      });
    }
  }

  await order.save();

  res.json({
    success: true,
    message:
      order.paymentMethod === 'COD'
        ? 'Cash on Delivery order confirmed!'
        : 'Sandbox payment completed successfully!',
    order,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({
    success: true,
    orders,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('userId', 'name email');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  if (!order.userId._id.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to view this order.', 403);
  }

  res.json({
    success: true,
    order,
  });
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  if (!order.userId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to cancel this order.', 403);
  }
  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
    throw new AppError(
      `Orders with status "${order.orderStatus}" can no longer be cancelled.`,
      400
    );
  }

  // Restore inventory
  await Promise.all(
    order.itemsSnapshot.map((item) =>
      Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })
    )
  );

  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: req.body?.reason?.trim() || 'Cancelled by customer.',
    updatedBy: req.user._id,
  });

  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled and stock restored.',
    order,
  });
});

module.exports = {
  createOrder,
  processMockPayment,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
};
