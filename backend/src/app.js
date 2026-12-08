const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const yatraRoutes = require('./routes/yatra.routes');
const uploadRoutes = require('./routes/uploads.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors({ origin: process.env.APP_FRONTEND_URL || '*' }));
app.use(express.json({ limit: '10kb' }));

// Rate limiter for Auth endpoints (Mitigates OTP spam & SMS cost)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many OTP attempts from this IP. Please try again after 15 minutes.' },
});
// Mount Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/yatras', yatraRoutes);
app.use('/api/uploads', uploadRoutes);

// Health Check
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'Yatra API', timestamp: new Date() }));

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});