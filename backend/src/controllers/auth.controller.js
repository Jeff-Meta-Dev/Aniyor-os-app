const db = require('../config/db');
const jwt = require('jsonwebtoken');
const { sendOtp, verifyOtp } = require('../utils/twilio');

// POST /api/auth/send-otp
exports.sendOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone || !/^\+[1-9]\d{1,14}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Valid phone number with country code (E.164) is required.' });
    }

    await sendOtp(phone);
    return res.status(200).json({ success: true, message: `OTP sent successfully to ${phone}` });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/verify-otp
exports.verifyOtpAndLogin = async (req, res, next) => {
  try {
    const { phone, code, requestedRole } = req.body;
    if (!phone || !code) {
      return res.status(400).json({ success: false, message: 'Phone and 6-digit OTP code are required.' });
    }

    // Verify OTP via Twilio
    const verification = await verifyOtp(phone, code);
    if (verification.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
    }

    // Check if user exists or create them
    let userQuery = await db.query('SELECT * FROM users WHERE phone = $1', [phone]);
    let user = userQuery.rows[0];

    const validRoles = ['admin', 'yatri', 'yatri-leader', 'vendor'];
    const assignedRole = validRoles.includes(requestedRole) ? requestedRole : 'yatri';

    if (!user) {
      const insertQuery = `
        INSERT INTO users (phone, role, is_phone_verified, is_onboarded)
        VALUES ($1, $2, TRUE, FALSE)
        RETURNING *;
      `;
      const newUser = await db.query(insertQuery, [phone, assignedRole]);
      user = newUser.rows[0];
    } else {
      await db.query('UPDATE users SET is_phone_verified = TRUE WHERE id = $1', [user.id]);
    }

    // Issue JWT
    const token = jwt.sign(
      { id: user.id, phone: user.phone, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
    );

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully.',
      token,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.full_name,
        role: user.role,
        isOnboarded: user.is_onboarded,
      },
    });
  } catch (error) {
    next(error);
  }
};