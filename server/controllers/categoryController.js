const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true' && req.user?.role === 'admin';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter).sort({ name: 1 }).lean();

  const counts = await Product.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: '$categoryId', productCount: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [c._id.toString(), c.productCount]));

  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat._id.toString()) || 0,
  }));

  res.json({
    success: true,
    categories: enriched,
  });
});

const getCategoryBySlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };

  const category = await Category.findOne(query);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  res.json({
    success: true,
    category,
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, isActive } = req.body;
  if (!name || !name.trim()) {
    throw new AppError('Category name is required.', 400);
  }

  const slug = slugify(name);
  const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
  if (existing) {
    throw new AppError('A category with this name already exists.', 409);
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description?.trim() || '',
    image: image?.trim() || '/images/categories/default.svg',
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const { name, description, image, isActive } = req.body;
  if (name !== undefined) {
    if (!name.trim()) {
      throw new AppError('Category name cannot be empty.', 400);
    }
    category.name = name.trim();
    category.slug = slugify(name);
  }
  if (description !== undefined) category.description = description.trim();
  if (image !== undefined) category.image = image.trim() || '/images/categories/default.svg';
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();

  res.json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const productCount = await Product.countDocuments({ categoryId: category._id });
  if (productCount > 0) {
    throw new AppError(
      `Cannot delete category with ${productCount} linked product(s). Reassign or delete those products first.`,
      400
    );
  }

  await category.deleteOne();

  res.json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
