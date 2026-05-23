const asyncHandler = require('../utils/asyncHandler');
const orderService = require('../service/order.service');

exports.checkout = asyncHandler(async (req, res) => {
  const order = await orderService.checkout(req.user.id, req.body);
  res.status(201).json({ success: true, data: order });
});

exports.pay = asyncHandler(async (req, res) => {
  const order = await orderService.pay(Number(req.params.id), req.user.id);
  res.json({ success: true, data: order });
});

exports.ship = asyncHandler(async (req, res) => {
  const order = await orderService.ship(Number(req.params.id), req.user.id, req.body);
  res.json({ success: true, data: order });
});

exports.deliver = asyncHandler(async (req, res) => {
  const order = await orderService.deliver(Number(req.params.id));
  res.json({ success: true, data: order });
});

exports.complete = asyncHandler(async (req, res) => {
  const order = await orderService.complete(Number(req.params.id), req.user.id);
  res.json({ success: true, data: order });
});

exports.myOrders = asyncHandler(async (req, res) => {
  const role = req.user.role;
  let data;
  if (role === 'admin') data = await orderService.listAll();
  else if (role === 'seller') data = await orderService.listForSeller(req.user.id);
  else data = await orderService.listForBuyer(req.user.id);
  res.json({ success: true, data });
});

exports.detail = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(Number(req.params.id));
  res.json({ success: true, data: order });
});
