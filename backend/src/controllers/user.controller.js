const db = require('../config/db');

// POST /api/users/onboarding
exports.completeOnboarding = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { fullName, age, travelPreference, location, role } = req.body;

    if (!fullName || !age || !location) {
      return res.status(400).json({
        success: false,
        message: 'Full name, age, and location are required for onboarding.',
      });
    }

    const validRoles = ['yatri', 'yatri-leader', 'vendor'];
    const updatedRole = validRoles.includes(role) ? role : req.user.role;

    const query = `
      UPDATE users 
      SET 
        full_name = $1,
        age = $2,
        travel_preference = $3::jsonb,
        location = $4::jsonb,
        role = $5,
        is_onboarded = TRUE,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $6
      RETURNING id, phone, full_name, age, travel_preference, location, role, is_onboarded;
    `;

    const values = [
      fullName,
      age,
      JSON.stringify(travelPreference || []),
      JSON.stringify(location || {}),
      updatedRole,
      userId,
    ];

    const { rows } = await db.query(query, values);

    return res.status(200).json({
      success: true,
      message: 'Onboarding completed successfully.',
      profile: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/me
exports.getMe = async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    return res.status(200).json({ success: true, user: rows[0] });
  } catch (error) {
    next(error);
  }
};