const router = require('express').Router();
const ctrl = require('../controllers/payment.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.post('/charge', authenticate, requireRole('buyer'), ctrl.charge);
router.get('/by-code/:code', authenticate, ctrl.getByCode);
router.post('/by-code/:code/simulate-paid', authenticate, requireRole('buyer'), ctrl.simulatePaid);
router.get('/order/:orderId', authenticate, ctrl.listForOrder);

module.exports = router;
