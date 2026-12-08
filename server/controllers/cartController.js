const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const buildCartPayload = async (cartDoc) => {
  if (!cartDoc) {
    return {
      items: [],
      summary: { itemCount: 0, subtotal: 0, shipping: 0, tax: 0, total: 0 },
    };
  }

  await cartDoc.populate({
    path: 'items.productId',
    select: 'name slug price compareAtPrice images stock status variants brand',
  });

  // Remove items whose product was deleted or archived
  const validItems = cartDoc.items.filter(
    (item) => item.productId && item.productId.status === 'active'
  );

  if (validItems.length !== cartDoc.items.length) {
    cartDoc.items = validItems;
    await cartDoc.save();
  }

  let subtotal = 0;
  let itemCount = 0;

  const formattedItems = validItems.map((item) => {
    const product = item.productId;
    const unitPrice = product.price;
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    itemCount += item.quantity;

    return {
      _id: item._id,
      product: {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        images: product.images,
        stock: product.stock,
      },
      variant: item.variant,
      quantity: item.quantity,
      lineTotal,
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  return {
    items: formattedItems,
    summary: { itemCount, subtotal, shipping, tax, total },
  };
};

const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    cart = await Cart.create({ userId: req.user._id, items: [] });
  }
  const payload = await buildCartPayload(cart);
  res.json({ success: true, ...payload });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variant = {} } = req.body;
  const qty = parseInt(quantity, 10);

  if (!productId || Number.isNaN(qty) || qty < 1) {
    throw new AppError('Valid productId and positive quantity are required.', 400);
  }

  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') {
    throw new AppError('Product is unavailable.', 404);
  }
  if (product.stock < 1) {
    throw new AppError('This product is currently out of stock.', 400);
  }

  const color = (variant.color || product.variants?.colors?.[0] || '').trim();
  const size = (variant.size || product.variants?.sizes?.[0] || '').trim();

  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    cart = new Cart({ userId: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) =>
      item.productId.equals(product._id) &&
      (item.variant?.color || '') === color &&
      (item.variant?.size || '') === size
  );

  if (existingIndex > -1) {
    const newQty = cart.items[existingIndex].quantity + qty;
    if (newQty > product.stock) {
      throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
    }
    cart.items[existingIndex].quantity = newQty;
    cart.items[existingIndex].priceSnapshot = product.price;
  } else {
    if (qty > product.stock) {
      throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
    }
    cart.items.push({
      productId: product._id,
      variant: { color, size },
      quantity: qty,
      priceSnapshot: product.price,
    });
  }

  await cart.save();
  const payload = await buildCartPayload(cart);

  res.status(200).json({
    success: true,
    message: `${product.name} added to cart.`,
    ...payload,
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const qty = parseInt(quantity, 10);

  if (Number.isNaN(qty)) {
    throw new AppError('Quantity must be a valid number.', 400);
  }

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    throw new AppError('Cart item not found.', 404);
  }

  if (qty <= 0) {
    item.deleteOne();
  } else {
    const product = await Product.findById(item.productId);
    if (!product || product.status !== 'active') {
      throw new AppError('Product is no longer available.', 400);
    }
    if (qty > product.stock) {
      throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
    }
    item.quantity = qty;
    item.priceSnapshot = product.price;
  }

  await cart.save();
  const payload = await buildCartPayload(cart);

  res.json({
    success: true,
    message: 'Cart updated.',
    ...payload,
  });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    throw new AppError('Cart item not found.', 404);
  }

  item.deleteOne();
  await cart.save();
  const payload = await buildCartPayload(cart);

  res.json({
    success: true,
    message: 'Item removed from cart.',
    ...payload,
  });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
  const payload = await buildCartPayload(cart);
  res.json({
    success: true,
    message: 'Cart cleared.',
    ...payload,
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
