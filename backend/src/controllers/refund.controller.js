const asyncHandler = require('../utils/asyncHandler');
const refundService = require('../service/refund.service');

exports.create = asyncHandler(async (req, res) => {
  const evidences = (req.files || []).map((f) => ({
    file_url: `/uploads/${f.filename}`,
    file_type: f.mimetype,
    file_size: f.size,
    original_name: f.originalname,
  }));
  const refund = await refundService.createRefund(req.user.id, {
    ...req.body,
    evidences,
  });
  res.status(201).json({ success: true, data: refund });
});

exports.detail = asyncHandler(async (req, res) => {
  const refund = await refundService.getRefund(Number(req.params.id));
  res.json({ success: true, data: refund });
});

exports.approveBySeller = asyncHandler(async (req, res) => {
  const refund = await refundService.approveBySeller(
    Number(req.params.id), req.user.id, req.body || {},
  );
  res.json({ success: true, data: refund });
});

exports.rejectBySeller = asyncHandler(async (req, res) => {
  const refund = await refundService.rejectBySeller(
    Number(req.params.id), req.user.id, req.body.seller_response,
  );
  res.json({ success: true, data: refund });
});

exports.shipBack = asyncHandler(async (req, res) => {
  const refund = await refundService.shipBack(Number(req.params.id), req.user.id, req.body || {});
  res.json({ success: true, data: refund });
});

exports.confirmReceived = asyncHandler(async (req, res) => {
  const refund = await refundService.confirmReceived(Number(req.params.id), req.user.id);
  res.json({ success: true, data: refund });
});

exports.verifyReturn = asyncHandler(async (req, res) => {
  const refund = await refundService.verifyReturn(
    Number(req.params.id), req.user.id, req.body || {},
  );
  res.json({ success: true, data: refund });
});

exports.disputeVerification = asyncHandler(async (req, res) => {
  const refund = await refundService.disputeVerification(
    Number(req.params.id), req.user.id, req.body || {},
  );
  res.json({ success: true, data: refund });
});

exports.listForSeller = asyncHandler(async (req, res) => {
  const data = await refundService.listForSeller(req.user.id);
  res.json({ success: true, data });
});
