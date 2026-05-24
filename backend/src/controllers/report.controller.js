const asyncHandler = require('../utils/asyncHandler');
const reportService = require('../service/report.service');

exports.sellerSummary = asyncHandler(async (req, res) => {
  const data = await reportService.sellerSummary(req.user.id);
  res.json({ success: true, data });
});

exports.sellerTimeline = asyncHandler(async (req, res) => {
  const data = await reportService.sellerTimeline(req.user.id);
  res.json({ success: true, data });
});

exports.adminLedger = asyncHandler(async (req, res) => {
  const data = await reportService.adminLedger();
  res.json({ success: true, data });
});

exports.adminTimeline = asyncHandler(async (req, res) => {
  const data = await reportService.adminTimeline();
  res.json({ success: true, data });
});

exports.adminTransactions = asyncHandler(async (req, res) => {
  const data = await reportService.adminTransactions(req.query);
  res.json({ success: true, data });
});
