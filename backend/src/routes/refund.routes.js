const router = require('express').Router();
const ctrl = require('../controllers/refund.controller');
const upload = require('../middleware/upload');
const { authenticate, requireRole } = require('../middleware/auth');

// Buyer creates refund (with multiple files)
router.post(
  '/',
  authenticate,
  requireRole('buyer'),
  upload.array('evidences', 10),
  ctrl.create,
);

router.get('/seller', authenticate, requireRole('seller'), ctrl.listForSeller);
router.get('/:id', authenticate, ctrl.detail);

router.post('/:id/approve', authenticate, requireRole('seller'), ctrl.approveBySeller);
router.post('/:id/reject', authenticate, requireRole('seller'), ctrl.rejectBySeller);

// Buyer-side return shipping flow
router.post('/:id/ship-back', authenticate, requireRole('buyer'), ctrl.shipBack);
router.post('/:id/dispute-verification', authenticate, requireRole('buyer'), ctrl.disputeVerification);

// Seller-side return verification flow
router.post('/:id/confirm-received', authenticate, requireRole('seller'), ctrl.confirmReceived);
router.post('/:id/verify', authenticate, requireRole('seller'), ctrl.verifyReturn);

module.exports = router;
