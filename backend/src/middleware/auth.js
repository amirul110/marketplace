const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Token tidak ditemukan'));
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    next(new HttpError(401, 'Token tidak valid atau kedaluwarsa'));
  }
}

function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, 'Belum login'));
    if (!allowed.includes(req.user.role)) {
      return next(new HttpError(403, 'Tidak memiliki akses untuk peran ini'));
    }
    next();
  };
}

module.exports = { authenticate, requireRole, JWT_SECRET };
