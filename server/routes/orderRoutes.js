const express = require('express');
const {
  createOrder,
  processMockPayment,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);
router.post('/:id/mock-payment', processMockPayment);
router.patch('/:id/cancel', cancelMyOrder);

module.exports = router;
