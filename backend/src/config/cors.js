const cors = require('cors');

const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

const corsOptions = {
  origin: corsOrigin.split(',').map((s) => s.trim()),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

module.exports = cors(corsOptions);
