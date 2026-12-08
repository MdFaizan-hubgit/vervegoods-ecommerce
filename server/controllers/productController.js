const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    inStock,
    featured,
    status,
    sort = 'newest',
    page = 1,
    limit = 12,
    includeAll = 'false',
  } = req.query;

  const filter = {};

  // Non-admin queries only see active products
  if (includeAll === 'true' && req.user?.role === 'admin') {
    if (status && status !== 'all') {
      filter.status = status;
    }
  } else {
    filter.status = 'active';
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { brand: regex }, { sku: regex }];
  }

  if (category && category !== 'all') {
    if (mongoose.Types.ObjectId.isValid(category)) {
      filter.categoryId = category;
    } else {
      const cat = await Category.findOne({ slug: category.toLowerCase() });
      if (cat) {
        filter.categoryId = cat._id;
      } else {
        return res.json({
          success: true,
          products: [],
          pagination: { page: 1, limit: Number(limit), total: 0, totalPages: 0 },
        });
      }
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price.$lte = Number(maxPrice);
    }
    if (Object.keys(filter.price).length === 0) {
      delete filter.price;
    }
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingAverage: -1, reviewCount: -1 },
    name_asc: { name: 1 },
  };
  const sortOption = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('categoryId', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  const product = await Product.findOne(query).populate('categoryId', 'name slug');
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const reviews = await Review.find({ productId: product._id })
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    product,
    reviews,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    brand,
    description,
    highlights,
    price,
    compareAtPrice,
    images,
    categoryId,
    stock,
    variants,
    status,
    isFeatured,
  } = req.body;

  if (!name || !sku || !description || price === undefined || !categoryId) {
    throw new AppError('Name, SKU, description, price, and category are required.', 400);
  }

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new AppError('Selected category does not exist.', 400);
  }

  const baseSlug = slugify(name);
  let finalSlug = baseSlug;
  const slugConflict = await Product.findOne({ slug: finalSlug });
  if (slugConflict) {
    finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  const cleanImages =
    Array.isArray(images) && images.length > 0
      ? images.map((img) => img.trim()).filter(Boolean)
      : ['/images/products/placeholder.svg'];

  const product = await Product.create({
    name: name.trim(),
    slug: finalSlug,
    sku: sku.trim().toUpperCase(),
    brand: brand?.trim() || 'VerveGoods',
    description: description.trim(),
    highlights: Array.isArray(highlights)
      ? highlights.map((h) => h.trim()).filter(Boolean)
      : [],
    price: Number(price),
    compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
    images: cleanImages,
    categoryId,
    stock: Number(stock ?? 0),
    variants: {
      colors: Array.isArray(variants?.colors)
        ? variants.colors.map((c) => c.trim()).filter(Boolean)
        : [],
      sizes: Array.isArray(variants?.sizes)
        ? variants.sizes.map((s) => s.trim()).filter(Boolean)
        : [],
    },
    status: status || 'active',
    isFeatured: Boolean(isFeatured),
  });

  const populated = await product.populate('categoryId', 'name slug');

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product: populated,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const {
    name,
    sku,
    brand,
    description,
    highlights,
    price,
    compareAtPrice,
    images,
    categoryId,
    stock,
    variants,
    status,
    isFeatured,
  } = req.body;

  if (categoryId) {
    const category = await Category.findById(categoryId);
    if (!category) {
      throw new AppError('Selected category does not exist.', 400);
    }
    product.categoryId = categoryId;
  }

  if (name !== undefined) product.name = name.trim();
  if (sku !== undefined) product.sku = sku.trim().toUpperCase();
  if (brand !== undefined) product.brand = brand.trim();
  if (description !== undefined) product.description = description.trim();
  if (highlights !== undefined) {
    product.highlights = Array.isArray(highlights)
      ? highlights.map((h) => h.trim()).filter(Boolean)
      : [];
  }
  if (price !== undefined) product.price = Number(price);
  if (compareAtPrice !== undefined) {
    product.compareAtPrice = compareAtPrice ? Number(compareAtPrice) : null;
  }
  if (images !== undefined && Array.isArray(images) && images.length > 0) {
    product.images = images.map((i) => i.trim()).filter(Boolean);
  }
  if (stock !== undefined) product.stock = Math.max(0, Number(stock));
  if (variants !== undefined) {
    product.variants = {
      colors: Array.isArray(variants.colors)
        ? variants.colors.map((c) => c.trim()).filter(Boolean)
        : [],
      sizes: Array.isArray(variants.sizes)
        ? variants.sizes.map((s) => s.trim()).filter(Boolean)
        : [],
    };
  }
  if (status !== undefined) product.status = status;
  if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);

  await product.save();
  const populated = await product.populate('categoryId', 'name slug');

  res.json({
    success: true,
    message: 'Product updated successfully.',
    product: populated,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  await Promise.all([
    product.deleteOne(),
    Cart.updateMany({}, { $pull: { items: { productId: product._id } } }),
    Wishlist.updateMany({}, { $pull: { productIds: product._id } }),
    Review.deleteMany({ productId: product._id }),
  ]);

  res.json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

module.exports = {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
