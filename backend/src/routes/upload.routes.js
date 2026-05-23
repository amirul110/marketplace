const router = require('express').Router();
const upload = require('../middleware/upload');
const ctrl = require('../controllers/upload.controller');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, upload.single('file'), ctrl.upload);

module.exports = router;
