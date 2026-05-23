const asyncHandler = require('../utils/asyncHandler');
const disputeService = require('../service/dispute.service');

exports.list = asyncHandler(async (req, res) => {
  const data = await disputeService.listDisputes();
  res.json({ success: true, data });
});

exports.detail = asyncHandler(async (req, res) => {
  const data = await disputeService.getDispute(Number(req.params.id));
  res.json({ success: true, data });
});

exports.resolve = asyncHandler(async (req, res) => {
  const data = await disputeService.resolve(
    Number(req.params.id),
    req.user.id,
    req.body,
  );
  res.json({ success: true, data });
});
