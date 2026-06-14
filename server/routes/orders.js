const express = require('express');
const router = express.Router();
const {
  placeOrder, getMyOrders, getOrder, getAllOrders, updateOrderStatus, cancelOrder, getAdminStats,
  createRazorpayOrder, verifyRazorpayPayment,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.post('/', placeOrder);
router.post('/razorpay', createRazorpayOrder);
router.post('/verify', verifyRazorpayPayment);
router.get('/mine', getMyOrders);
router.get('/admin/stats', adminOnly, getAdminStats);
router.get('/', adminOnly, getAllOrders);
router.get('/:id', getOrder);
router.put('/:id/status', adminOnly, updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

module.exports = router;

