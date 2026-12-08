const Review = require('../models/Review');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { productId } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAverage = stats[0] ? Number(stats[0].avgRating.toFixed(1)) : 0;
  const reviewCount = stats[0] ? stats[0].count : 0;

  await Product.findByIdAndUpdate(productId, { ratingAverage, reviewCount });
};

const upsertReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    throw new AppError('Rating must be between 1 and 5.', 400);
  }
  if (!comment || comment.trim().length < 5) {
    throw new AppError('Review comment must be at least 5 characters.', 400);
  }

  const existing = await Review.findOne({ userId: req.user._id, productId: product._id });
  let review;

  if (existing) {
    existing.rating = numericRating;
    existing.title = title?.trim() || '';
    existing.comment = comment.trim();
    review = await existing.save();
  } else {
    review = await Review.create({
      userId: req.user._id,
      productId: product._id,
      rating: numericRating,
      title: title?.trim() || '',
      comment: comment.trim(),
    });
  }

  await recalculateProductRating(product._id);
  await review.populate('userId', 'name avatar');

  const updatedProduct = await Product.findById(product._id).select('ratingAverage reviewCount');

  res.status(existing ? 200 : 201).json({
    success: true,
    message: existing ? 'Your review was updated.' : 'Thank you for your review!',
    review,
    ratingSummary: updatedProduct,
  });
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new AppError('Review not found.', 404);
  }

  if (!review.userId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to delete this review.', 403);
  }

  const productId = review.productId;
  await review.deleteOne();
  await recalculateProductRating(productId);

  res.json({
    success: true,
    message: 'Review deleted.',
  });
});

module.exports = {
  upsertReview,
  deleteReview,
};
