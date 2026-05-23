const router = require('express').Router();
const ctrl = require('../controllers/order.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', authenticate, ctrl.myOrders);
router.get('/:id', authenticate, ctrl.detail);
router.post('/checkout', authenticate, requireRole('buyer'), ctrl.checkout);
router.post('/:id/pay', authenticate, requireRole('buyer'), ctrl.pay);
router.post('/:id/ship', authenticate, requireRole('seller'), ctrl.ship);
router.post('/:id/deliver', authenticate, ctrl.deliver); // simulated courier hook
router.post('/:id/complete', authenticate, requireRole('buyer'), ctrl.complete);

module.exports = router;
