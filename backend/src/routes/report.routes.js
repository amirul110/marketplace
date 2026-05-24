const router = require('express').Router();
const ctrl = require('../controllers/report.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/seller/summary', authenticate, requireRole('seller'), ctrl.sellerSummary);
router.get('/seller/timeline', authenticate, requireRole('seller'), ctrl.sellerTimeline);
router.get('/admin/ledger', authenticate, requireRole('admin'), ctrl.adminLedger);
router.get('/admin/timeline', authenticate, requireRole('admin'), ctrl.adminTimeline);
router.get('/admin/transactions', authenticate, requireRole('admin'), ctrl.adminTransactions);

module.exports = router;
