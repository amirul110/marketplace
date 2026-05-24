const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ctrl = require('../controllers/conversation.controller');
const { authenticate } = require('../middleware/auth');

// Dedicated multer for chat: 10MB limit per file (images & general)
const uploadDir = path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-z0-9_-]/gi, '_');
    cb(null, `chat_${Date.now()}_${base}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

router.post('/', authenticate, ctrl.getOrCreate);
router.get('/', authenticate, ctrl.list);
router.get('/:id', authenticate, ctrl.detail);
router.get('/:id/messages', authenticate, ctrl.messages);
router.post(
  '/:id/messages',
  authenticate,
  upload.single('attachment'),
  ctrl.sendMessage,
);
router.post('/:id/read', authenticate, ctrl.markRead);

module.exports = router;
