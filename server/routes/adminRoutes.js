const express = require('express');
const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getUsers,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/users', getUsers);

module.exports = router;
