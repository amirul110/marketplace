const router = require('express').Router();
const ctrl = require('../controllers/product.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', ctrl.list);
router.get('/:id', ctrl.detail);
router.post('/', authenticate, requireRole('seller', 'admin'), ctrl.create);

module.exports = router;
