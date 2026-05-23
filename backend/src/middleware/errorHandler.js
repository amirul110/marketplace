module.exports = function errorHandler(err, req, res, _next) {
  // eslint-disable-next-line no-console
  console.error('[Error]', err.status || 500, err.message);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    details: err.details || undefined,
  });
};
