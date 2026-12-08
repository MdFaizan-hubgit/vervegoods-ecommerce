const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ userId: req.user._id }).populate({
    path: 'productIds',
    populate: { path: 'categoryId', select: 'name slug' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ userId: req.user._id, productIds: [] });
  }

  const products = (wishlist.productIds || []).filter((p) => p && p.status === 'active');

  res.json({
    success: true,
    products,
  });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    throw new AppError('productId is required.', 400);
  }

  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') {
    throw new AppError('Product not found.', 404);
  }

  let wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ userId: req.user._id, productIds: [] });
  }

  const exists = wishlist.productIds.some((id) => id.equals(product._id));
  if (exists) {
    wishlist.productIds = wishlist.productIds.filter((id) => !id.equals(product._id));
  } else {
    wishlist.productIds.push(product._id);
  }

  await wishlist.save();
  await wishlist.populate({
    path: 'productIds',
    populate: { path: 'categoryId', select: 'name slug' },
  });

  const products = (wishlist.productIds || []).filter((p) => p && p.status === 'active');

  res.json({
    success: true,
    saved: !exists,
    message: exists ? 'Removed from wishlist.' : 'Saved to wishlist.',
    products,
  });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (!wishlist) {
    return res.json({ success: true, products: [] });
  }

  wishlist.productIds = wishlist.productIds.filter(
    (id) => id.toString() !== req.params.productId
  );
  await wishlist.save();
  await wishlist.populate({
    path: 'productIds',
    populate: { path: 'categoryId', select: 'name slug' },
  });

  res.json({
    success: true,
    message: 'Removed from wishlist.',
    products: (wishlist.productIds || []).filter((p) => p && p.status === 'active'),
  });
});

module.exports = {
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
};
