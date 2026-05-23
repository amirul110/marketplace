const router = require('express').Router();
const ctrl = require('../controllers/dispute.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', authenticate, requireRole('admin'), ctrl.list);
router.get('/:id', authenticate, requireRole('admin'), ctrl.detail);
router.post('/:id/resolve', authenticate, requireRole('admin'), ctrl.resolve);

module.exports = router;
