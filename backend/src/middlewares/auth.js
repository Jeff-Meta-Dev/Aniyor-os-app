const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Verify Bearer JWT
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { rows } = await db.query('SELECT id, phone, role, is_onboarded FROM users WHERE id = $1', [decoded.id]);
    
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'User not found or deleted.' });
    }

    req.user = rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

// Role-Based Authorization
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Forbidden: Requires one of the following roles: [${allowedRoles.join(', ')}]` 
      });
    }
    next();
  };
};

module.exports = { authenticate, authorizeRoles };