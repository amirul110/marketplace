const asyncHandler = require('../utils/asyncHandler');
const paymentService = require('../service/payment.service');

exports.charge = asyncHandler(async (req, res) => {
  const txn = await paymentService.charge(req.user.id, req.body);
  res.status(201).json({ success: true, data: txn });
});

exports.getByCode = asyncHandler(async (req, res) => {
  const txn = await paymentService.getByCode(req.params.code, req.user.id);
  res.json({ success: true, data: txn });
});

exports.simulatePaid = asyncHandler(async (req, res) => {
  const txn = await paymentService.simulatePaid(req.params.code, req.user.id);
  res.json({ success: true, data: txn });
});

exports.listForOrder = asyncHandler(async (req, res) => {
  const data = await paymentService.listForOrder(Number(req.params.orderId));
  res.json({ success: true, data });
});
