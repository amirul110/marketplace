const router = require('express').Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date() }));

router.use('/auth', require('./routes/auth.routes'));
router.use('/products', require('./routes/product.routes'));
router.use('/orders', require('./routes/order.routes'));
router.use('/refunds', require('./routes/refund.routes'));
router.use('/disputes', require('./routes/dispute.routes'));
router.use('/uploads', require('./routes/upload.routes'));
router.use('/conversations', require('./routes/conversation.routes'));
router.use('/payments', require('./routes/payment.routes'));
router.use('/reports', require('./routes/report.routes'));

module.exports = router;
