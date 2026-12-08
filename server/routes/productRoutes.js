const express = require('express');
const {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { upsertReview } = require('../controllers/reviewController');
const { protect, optionalProtect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalProtect, getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);

router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

router.post('/:productId/reviews', protect, upsertReview);

module.exports = router;
