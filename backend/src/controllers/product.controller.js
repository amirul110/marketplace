const asyncHandler = require('../utils/asyncHandler');
const productService = require('../service/product.service');

exports.list = asyncHandler(async (req, res) => {
  const products = await productService.listProducts(req.query);
  res.json({ success: true, data: products });
});

exports.detail = asyncHandler(async (req, res) => {
  const product = await productService.getProduct(req.params.id);
  res.json({ success: true, data: product });
});

exports.create = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.user.id, req.body);
  res.status(201).json({ success: true, data: product });
});
