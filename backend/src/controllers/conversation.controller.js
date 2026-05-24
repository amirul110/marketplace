const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const conversationService = require('../service/conversation.service');

exports.getOrCreate = asyncHandler(async (req, res) => {
  if (req.user.role !== 'buyer') {
    throw new HttpError(403, 'Hanya pembeli yang dapat memulai chat');
  }
  const conv = await conversationService.getOrCreate(req.user.id, req.body);
  res.status(201).json({ success: true, data: conv });
});

exports.list = asyncHandler(async (req, res) => {
  const data = await conversationService.listForUser(req.user.id, req.user.role);
  res.json({ success: true, data });
});

exports.detail = asyncHandler(async (req, res) => {
  const data = await conversationService.getById(Number(req.params.id), req.user.id);
  res.json({ success: true, data });
});

exports.messages = asyncHandler(async (req, res) => {
  const data = await conversationService.listMessages(Number(req.params.id), req.user.id, req.query);
  res.json({ success: true, ...data });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  let attachment = null;
  if (req.file) {
    attachment = {
      file_url: `/uploads/${req.file.filename}`,
      file_type: req.file.mimetype,
      file_size: req.file.size,
      original_name: req.file.originalname,
    };
  }
  const message = await conversationService.sendMessage(
    Number(req.params.id),
    req.user.id,
    req.user.role,
    { body: req.body.body, attachment },
  );
  res.status(201).json({ success: true, data: message });
});

exports.markRead = asyncHandler(async (req, res) => {
  const data = await conversationService.markRead(Number(req.params.id), req.user.id);
  res.json({ success: true, ...data });
});
