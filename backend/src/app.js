require('dotenv').config();
const express = require('express');
const path = require('path');
const corsMiddleware = require('./config/cors');
const errorHandler = require('./middleware/errorHandler');
const apiRoutes = require('./app.routes');

const app = express();

app.use(corsMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use(
  '/uploads',
  express.static(path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads')),
);

app.use('/api', apiRoutes);

app.use((req, res, _next) => {
  res.status(404).json({ success: false, message: `Endpoint tidak ditemukan: ${req.path}` });
});

app.use(errorHandler);

module.exports = app;
