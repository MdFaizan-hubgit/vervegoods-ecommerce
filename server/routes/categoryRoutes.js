const express = require('express');
const {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, optionalProtect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalProtect, getCategories);
router.get('/:idOrSlug', getCategoryBySlug);

router.post('/', protect, authorize('admin'), createCategory);
router.put('/:id', protect, authorize('admin'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
