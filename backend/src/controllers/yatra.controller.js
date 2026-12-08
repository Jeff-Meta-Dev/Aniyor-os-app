const db = require('../config/db');
const { nanoid } = require('nanoid');
const jwt = require('jsonwebtoken');
const { validateYatraDateRange } = require('../utils/yatraDateRange');

// POST /api/yatras (Creates Draft Yatra with Quick Setup, Details, Services & Payment)
exports.createYatra = async (req, res, next) => {
  try {
    const leaderId = req.user.id;
    const {
      title,
      description,
      coverImage,
      // Quick Setup parameters
      destination,
      destinationLocation,
      durationDays,
      selectedMonth,
      startDate,
      endDate,
      maxPeople,
      audience,
      locationDetails,
      // Access Type
      registrationAccess,
      // Selected Services array (e.g. ["local_transport", "travel", "stay", "prasadam"])
      services,
      // Payment config object (UPI, Bank Details, Gateway Link)
      payment,
    } = req.body;

    // Validation
    const dest = (destination || destinationLocation || '').trim();
    const days = Number(durationDays);
    const people = Number(maxPeople);
    const month = selectedMonth || locationDetails?.month || null;
    const yatraAudience = audience || locationDetails?.audience || 'Youth';

    if (!dest || !Number.isInteger(days) || days <= 0 || !startDate || !endDate ||
        !Number.isInteger(people) || people <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Destination, positive whole-number duration and max participants, and start/end dates are required.',
      });
    }

    const dateError = validateYatraDateRange({
      startDate,
      endDate,
      durationDays: days,
    });
    if (dateError) {
      return res.status(400).json({ success: false, message: dateError });
    }

    const inviteCode = nanoid(10);
    const yatraTitle = title || `Yatra to ${dest}`;

    const insertYatraQuery = `
      INSERT INTO yatras (
        leader_id,
        title,
        description,
        cover_image,
        destination,
        duration_days,
        selected_month,
        start_date,
        end_date,
        max_people,
        current_people_count,
        audience,
        registration_access,
        services,
        payment_config,
        invite_code,
        status
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, $11, $12, $13::jsonb, $14::jsonb, $15, 'draft'
      )
      RETURNING *;
    `;

    const values = [
      leaderId,
      yatraTitle,
      description || null,
      coverImage || null,
      dest,
      days,
      month,
      startDate,
      endDate,
      people,
      yatraAudience,
      registrationAccess || 'Open Registration',
      JSON.stringify(services || []),
      JSON.stringify(payment || {}),
      inviteCode,
    ];

    const { createdYatra, userProfile } = await db.transaction(async (client) => {
      const { rows } = await client.query(insertYatraQuery, values);
      const createdYatra = rows[0];

      await client.query(
        `INSERT INTO yatra_members (yatra_id, user_id, role)
         VALUES ($1, $2, 'leader')
         ON CONFLICT (yatra_id, user_id) DO NOTHING;`,
        [createdYatra.id, leaderId]
      );

      await client.query(
        "UPDATE users SET role = 'yatri-leader', updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND role = 'yatri'",
        [leaderId]
      );

      const userRes = await client.query(
        `SELECT id, phone, full_name, age, role, location, travel_preference, is_onboarded
         FROM users WHERE id = $1`,
        [leaderId]
      );

      return { createdYatra, userProfile: userRes.rows[0] };
    });

    const joinLink = `${process.env.APP_FRONTEND_URL || 'http://localhost:3000'}/yatra/join/${inviteCode}`;
    const token = jwt.sign(
      { id: userProfile.id, phone: userProfile.phone, role: userProfile.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Draft Yatra created successfully.',
      yatra: createdYatra,
      user: {
        id: userProfile.id,
        phone: userProfile.phone,
        fullName: userProfile.full_name,
        age: userProfile.age,
        role: userProfile.role,
        location: userProfile.location,
        travelPreference: userProfile.travel_preference,
        isOnboarded: userProfile.is_onboarded,
      },
      token,
      inviteCode,
      joinLink,
    });
  } catch (error) {
    next(error);
  }
};

function readMemberBookingSection(value, sectionName, fields, requiredFields) {
  if (value === undefined || value === null) {
    return { data: null, error: null };
  }
  if (typeof value !== 'object' || Array.isArray(value)) {
    return { data: null, error: `${sectionName} details must be an object.` };
  }

  const data = {};
  for (const [key, label, maxLength] of fields) {
    const fieldValue = value[key];
    if (fieldValue === undefined || fieldValue === null || fieldValue === '') {
      data[key] = null;
    } else if (typeof fieldValue !== 'string' || fieldValue.trim().length > maxLength) {
      return { data: null, error: `${label} must be at most ${maxLength} characters.` };
    } else {
      data[key] = fieldValue.trim();
    }
  }

  const hasData = Object.values(data).some(Boolean);
  if (!hasData) return { data: null, error: null };

  for (const [key, label] of requiredFields) {
    if (!data[key]) {
      return { data: null, error: `${label} is required when adding ${sectionName.toLowerCase()} details.` };
    }
  }

  for (const key of Object.keys(data).filter((field) => field.toLowerCase().includes('date'))) {
    if (!data[key]) continue;
    const date = new Date(`${data[key]}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data[key]) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== data[key]) {
      return { data: null, error: `${key} must use YYYY-MM-DD format.` };
    }
  }

  return { data, error: null };
}

function getMemberBookingInput(body) {
  const transport = readMemberBookingSection(
    body.transportDetails,
    'Transport',
    [
      ['mode', 'Transport mode', 40],
      ['provider', 'Transport provider', 120],
      ['reference', 'Transport booking reference', 120],
      ['from', 'Transport origin', 200],
      ['to', 'Transport destination', 200],
      ['departureDate', 'Departure date', 10],
      ['arrivalDate', 'Arrival date', 10],
    ],
    [['mode', 'Transport mode'], ['from', 'Transport origin'], ['to', 'Transport destination']]
  );
  if (transport.error) return { error: transport.error };
  if (
    transport.data?.departureDate &&
    transport.data?.arrivalDate &&
    transport.data.arrivalDate < transport.data.departureDate
  ) {
    return { error: 'Transport arrival date cannot be before departure date.' };
  }

  const accommodation = readMemberBookingSection(
    body.accommodationDetails,
    'Accommodation',
    [
      ['propertyName', 'Accommodation name', 200],
      ['reference', 'Accommodation booking reference', 120],
      ['address', 'Accommodation address', 255],
      ['checkInDate', 'Check-in date', 10],
      ['checkOutDate', 'Check-out date', 10],
    ],
    [
      ['propertyName', 'Accommodation name'],
      ['checkInDate', 'Check-in date'],
      ['checkOutDate', 'Check-out date'],
    ]
  );
  if (accommodation.error) return { error: accommodation.error };
  if (
    accommodation.data?.checkInDate &&
    accommodation.data?.checkOutDate &&
    accommodation.data.checkOutDate < accommodation.data.checkInDate
  ) {
    return { error: 'Check-out date cannot be before check-in date.' };
  }

  return {
    transport: transport.data,
    accommodation: accommodation.data,
  };
}

// GET /api/yatras/join/:inviteCode (Preview invitation and group logistics)
exports.getYatraInvitePreview = async (req, res, next) => {
  try {
    const inviteCode = req.params.inviteCode.trim();
    const yatraResult = await db.query(
      `SELECT id, title, destination, cover_image, start_date, end_date,
              duration_days, max_people, current_people_count, status
       FROM yatras WHERE invite_code = $1`,
      [inviteCode]
    );
    if (!yatraResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired Yatra invite code.',
      });
    }

    const yatra = yatraResult.rows[0];
    const [membershipResult, transportResult, accommodationResult] = await Promise.all([
      db.query(
        'SELECT 1 FROM yatra_members WHERE yatra_id = $1 AND user_id = $2',
        [yatra.id, req.user.id]
      ),
      db.query(
        `SELECT title, mode, route_name, pickup_point, dropoff_point,
                departure_time, arrival_time
         FROM prebooked_transport
         WHERE yatra_id = $1
         ORDER BY created_at ASC`,
        [yatra.id]
      ),
      db.query(
        `SELECT property_name, location_address, lodging_type, check_in_date,
                check_in_time, check_out_date, check_out_time, amenities
         FROM prebooked_accommodations
         WHERE yatra_id = $1
         ORDER BY created_at ASC`,
        [yatra.id]
      ),
    ]);

    return res.status(200).json({
      success: true,
      yatra: {
        ...yatra,
        alreadyMember: membershipResult.rows.length > 0,
      },
      groupTransport: transportResult.rows,
      groupAccommodations: accommodationResult.rows,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/yatras/join/:inviteCode (Join using invitation code)
exports.joinYatraByLink = async (req, res, next) => {
  try {
    const inviteCode = req.params.inviteCode.trim();
    const bookingInput = getMemberBookingInput(req.body || {});
    if (bookingInput.error) {
      return res.status(400).json({ success: false, message: bookingInput.error });
    }

    const result = await db.transaction(async (client) => {
      const yatraResult = await client.query(
        'SELECT * FROM yatras WHERE invite_code = $1 FOR UPDATE',
        [inviteCode]
      );
      if (!yatraResult.rows.length) return { status: 404, message: 'Invalid or expired Yatra invite code.' };

      const yatra = yatraResult.rows[0];
      const memberResult = await client.query(
        'SELECT 1 FROM yatra_members WHERE yatra_id = $1 AND user_id = $2',
        [yatra.id, req.user.id]
      );
      if (memberResult.rows.length) {
        return { status: 409, message: 'You have already joined this Yatra.', yatraId: yatra.id };
      }
      if (yatra.current_people_count >= yatra.max_people) {
        return { status: 400, message: 'This Yatra group is already full.' };
      }

      await client.query(
        'INSERT INTO yatra_members (yatra_id, user_id, role) VALUES ($1, $2, $3)',
        [yatra.id, req.user.id, 'member']
      );

      if (bookingInput.transport || bookingInput.accommodation) {
        const transport = bookingInput.transport || {};
        const accommodation = bookingInput.accommodation || {};
        await client.query(
          `INSERT INTO yatra_member_prebookings (
             yatra_id, user_id, transport_mode, transport_provider, transport_reference,
             transport_from, transport_to, transport_departure_date, transport_arrival_date,
             accommodation_property, accommodation_reference, accommodation_address,
             accommodation_check_in, accommodation_check_out
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
           )`,
          [
            yatra.id,
            req.user.id,
            transport.mode || null,
            transport.provider || null,
            transport.reference || null,
            transport.from || null,
            transport.to || null,
            transport.departureDate || null,
            transport.arrivalDate || null,
            accommodation.propertyName || null,
            accommodation.reference || null,
            accommodation.address || null,
            accommodation.checkInDate || null,
            accommodation.checkOutDate || null,
          ]
        );
      }

      const updatedYatraResult = await client.query(
        'UPDATE yatras SET current_people_count = current_people_count + 1 WHERE id = $1 RETURNING *',
        [yatra.id]
      );
      return { yatra: updatedYatraResult.rows[0] };
    });

    if (result.status) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
        yatraId: result.yatraId,
      });
    }
    return res.status(200).json({
      success: true,
      message: `Successfully joined ${result.yatra.title}!`,
      yatra: result.yatra,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/yatras/:id (Fetch Details including Members, Policies, and Itinerary)
exports.getYatraDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    const yatraRes = await db.query('SELECT * FROM yatras WHERE id = $1', [id]);
    if (yatraRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Yatra not found.' });
    }

    // Members list
    const membersRes = await db.query(`
      SELECT ym.role AS member_role, ym.joined_at, u.id, u.full_name, u.phone, u.location
      FROM yatra_members ym
      JOIN users u ON ym.user_id = u.id
      WHERE ym.yatra_id = $1
      ORDER BY ym.joined_at ASC;
    `, [id]);

    // Associated policy record if configured
    const policyRes = await db.query('SELECT * FROM yatra_policies WHERE yatra_id = $1', [id]);

    // Associated itinerary days and stops
    const daysRes = await db.query(`
      SELECT 
        d.id, d.day_number, d.title, d.subtitle, d.distance_label,
        COALESCE(
          json_agg(
            json_build_object(
              'id', s.id,
              'stopOrder', s.stop_order,
              'scheduledTime', s.scheduled_time,
              'title', s.title,
              'category', s.category,
              'icon', s.icon,
              'durationLabel', s.duration_label,
              'notes', s.notes
            ) ORDER BY s.stop_order ASC
          ) FILTER (WHERE s.id IS NOT NULL), '[]'
        ) AS stops
      FROM itinerary_days d
      LEFT JOIN itinerary_stops s ON d.id = s.day_id
      WHERE d.yatra_id = $1
      GROUP BY d.id
      ORDER BY d.day_number ASC;
    `, [id]);

    return res.status(200).json({
      success: true,
      yatra: yatraRes.rows[0],
      members: membersRes.rows,
      policy: policyRes.rows[0] || null,
      itineraryDays: daysRes.rows,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/yatras/my-yatras (List all yatras the user has joined or created)
exports.getMyYatras = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { rows } = await db.query(`
      SELECT
        y.*,
        ym.role AS user_group_role,
        COALESCE(member_data.members, '[]'::json) AS members,
        COALESCE(itinerary_data.itinerary_days, '[]'::json) AS itinerary_days,
        CASE WHEN p.yatra_id IS NULL THEN NULL ELSE to_jsonb(p) END AS policy
      FROM yatras y
      JOIN yatra_members ym ON y.id = ym.yatra_id
      LEFT JOIN yatra_policies p ON p.yatra_id = y.id
      LEFT JOIN LATERAL (
        SELECT json_agg(
          json_build_object(
            'id', member_user.id,
            'fullName', COALESCE(NULLIF(member_user.full_name, ''), 'Yatri'),
            'role', member.role,
            'joinedAt', member.joined_at
          )
          ORDER BY member.joined_at ASC
        ) AS members
        FROM yatra_members member
        JOIN users member_user ON member_user.id = member.user_id
        WHERE member.yatra_id = y.id
      ) member_data ON TRUE
      LEFT JOIN LATERAL (
        SELECT json_agg(
          json_build_object(
            'id', d.id,
            'dayNumber', d.day_number,
            'calendarDate', d.calendar_date,
            'title', d.title,
            'subtitle', d.subtitle,
            'distanceLabel', d.distance_label,
            'summary', d.day_summary,
            'stops', COALESCE(stop_data.stops, '[]'::json)
          )
          ORDER BY d.day_number ASC
        ) AS itinerary_days
        FROM itinerary_days d
        LEFT JOIN LATERAL (
          SELECT json_agg(
            json_build_object(
              'id', s.id,
              'stopOrder', s.stop_order,
              'scheduledTime', s.scheduled_time,
              'title', s.title,
              'category', s.category,
              'durationLabel', s.duration_label,
              'notes', s.notes,
              'locationName', s.location_name
            )
            ORDER BY s.stop_order ASC
          ) AS stops
          FROM itinerary_stops s
          WHERE s.day_id = d.id
        ) stop_data ON TRUE
        WHERE d.yatra_id = y.id
      ) itinerary_data ON TRUE
      WHERE ym.user_id = $1
      ORDER BY y.created_at DESC;
    `, [userId]);

    return res.status(200).json({
      success: true,
      count: rows.length,
      yatras: rows,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/yatras/:id/publish (Transitions status from draft to published)
exports.publishYatra = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify creator or admin
    const checkQuery = await db.query(
      'SELECT leader_id FROM yatras WHERE id = $1',
      [id]
    );

    if (checkQuery.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Yatra not found.' });
    }

    if (checkQuery.rows[0].leader_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only the trip leader can publish this Yatra.' });
    }

    const { rows } = await db.query(
      "UPDATE yatras SET status = 'published', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *",
      [id]
    );

    return res.status(200).json({
      success: true,
      message: 'Yatra has been published successfully.',
      yatra: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// POLICIES CONTROLLERS
// ============================================================================

// POST /api/yatras/:id/policies (Upsert 16-Step Policy Document)
exports.saveYatraPolicies = async (req, res, next) => {
  try {
    const { id: yatraId } = req.params;
    const userId = req.user.id;

    // Verify creator or admin
    const checkQuery = await db.query(
      'SELECT leader_id FROM yatras WHERE id = $1',
      [yatraId]
    );

    if (checkQuery.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Yatra not found.' });
    }

    if (checkQuery.rows[0].leader_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the trip leader or admin can modify policies.',
      });
    }

    const {
      effectiveDate,
      inclusions,
      eligibilityType,
      minAge,
      maxAge,
      regStartDate,
      regEndDate,
      regType,
      regRules,
      yatraFee,
      acceptedPaymentOptions,
      initialPaymentDeadline,
      fullPaymentDeadline,
      accommodationType,
      roomSharing,
      refundModel,
      refundDeadlines,
      deductGatewayCharges,
      exceptionalApprovalRequired,
      refundProcessingDays,
      allowSubstitution,
      substitutionDeadlineDays,
      substitutionConditions,
      mainTravelSelfArranged,
      reportingDeadline,
      localTransportRules,
      mealPlan,
      dietaryPreferences,
      conductGuidelines,
      disciplinaryActions,
      minorGuardianConsent,
      requireMedicalAssistance,
      healthRequirements,
      coveredForceMajeureEvents,
      officialCommChannels,
      allowPromotionalMedia,
      separatePromoConsent,
      noPhotographyInSanctum,
      shareContactWithGroup,
      keepParticipantDataConfidential,
      organizerContactPhone,
      organizerContactEmail,
      customClauses,
      isPublished,
      formData,
    } = req.body;

    if (
      formData !== undefined &&
      (!formData || typeof formData !== 'object' || Array.isArray(formData))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Policy form data must be an object.',
      });
    }

    const upsertQuery = `
      INSERT INTO yatra_policies (
        yatra_id,
        effective_date,
        inclusions,
        eligibility_type,
        min_age,
        max_age,
        reg_start_date,
        reg_end_date,
        reg_type,
        reg_rules,
        yatra_fee,
        accepted_payment_options,
        initial_payment_deadline,
        full_payment_deadline,
        accommodation_type,
        room_sharing,
        refund_model,
        refund_deadlines,
        deduct_gateway_charges,
        exceptional_approval_required,
        refund_processing_days,
        allow_substitution,
        substitution_deadline_days,
        substitution_conditions,
        main_travel_self_arranged,
        reporting_deadline,
        local_transport_rules,
        meal_plan,
        dietary_preferences,
        conduct_guidelines,
        disciplinary_actions,
        minor_guardian_consent,
        require_medical_assistance,
        health_requirements,
        covered_force_majeure_events,
        official_comm_channels,
        allow_promotional_media,
        separate_promo_consent,
        no_photography_in_sanctum,
        share_contact_with_group,
        keep_participant_data_confidential,
        organizer_contact_phone,
        organizer_contact_email,
        custom_clauses,
        is_published,
        form_data,
        updated_at
      ) VALUES (
        $1, $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10::jsonb,
        $11, $12::jsonb, $13, $14, $15, $16, $17, $18::jsonb, $19, $20,
        $21, $22, $23, $24::jsonb, $25, $26, $27::jsonb, $28, $29::jsonb, $30::jsonb,
        $31::jsonb, $32, $33, $34::jsonb, $35::jsonb, $36::jsonb, $37, $38, $39, $40,
        $41, $42, $43, $44::jsonb, $45, $46::jsonb, CURRENT_TIMESTAMP
      )
      ON CONFLICT (yatra_id) DO UPDATE SET
        effective_date = EXCLUDED.effective_date,
        inclusions = EXCLUDED.inclusions,
        eligibility_type = EXCLUDED.eligibility_type,
        min_age = EXCLUDED.min_age,
        max_age = EXCLUDED.max_age,
        reg_start_date = EXCLUDED.reg_start_date,
        reg_end_date = EXCLUDED.reg_end_date,
        reg_type = EXCLUDED.reg_type,
        reg_rules = EXCLUDED.reg_rules,
        yatra_fee = EXCLUDED.yatra_fee,
        accepted_payment_options = EXCLUDED.accepted_payment_options,
        initial_payment_deadline = EXCLUDED.initial_payment_deadline,
        full_payment_deadline = EXCLUDED.full_payment_deadline,
        accommodation_type = EXCLUDED.accommodation_type,
        room_sharing = EXCLUDED.room_sharing,
        refund_model = EXCLUDED.refund_model,
        refund_deadlines = EXCLUDED.refund_deadlines,
        deduct_gateway_charges = EXCLUDED.deduct_gateway_charges,
        exceptional_approval_required = EXCLUDED.exceptional_approval_required,
        refund_processing_days = EXCLUDED.refund_processing_days,
        allow_substitution = EXCLUDED.allow_substitution,
        substitution_deadline_days = EXCLUDED.substitution_deadline_days,
        substitution_conditions = EXCLUDED.substitution_conditions,
        main_travel_self_arranged = EXCLUDED.main_travel_self_arranged,
        reporting_deadline = EXCLUDED.reporting_deadline,
        local_transport_rules = EXCLUDED.local_transport_rules,
        meal_plan = EXCLUDED.meal_plan,
        dietary_preferences = EXCLUDED.dietary_preferences,
        conduct_guidelines = EXCLUDED.conduct_guidelines,
        disciplinary_actions = EXCLUDED.disciplinary_actions,
        minor_guardian_consent = EXCLUDED.minor_guardian_consent,
        require_medical_assistance = EXCLUDED.require_medical_assistance,
        health_requirements = EXCLUDED.health_requirements,
        covered_force_majeure_events = EXCLUDED.covered_force_majeure_events,
        official_comm_channels = EXCLUDED.official_comm_channels,
        allow_promotional_media = EXCLUDED.allow_promotional_media,
        separate_promo_consent = EXCLUDED.separate_promo_consent,
        no_photography_in_sanctum = EXCLUDED.no_photography_in_sanctum,
        share_contact_with_group = EXCLUDED.share_contact_with_group,
        keep_participant_data_confidential = EXCLUDED.keep_participant_data_confidential,
        organizer_contact_phone = EXCLUDED.organizer_contact_phone,
        organizer_contact_email = EXCLUDED.organizer_contact_email,
        custom_clauses = EXCLUDED.custom_clauses,
        is_published = EXCLUDED.is_published,
        form_data = COALESCE(EXCLUDED.form_data, yatra_policies.form_data),
        updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;

    const values = [
      yatraId,
      effectiveDate || new Date(),
      JSON.stringify(inclusions || {}),
      eligibilityType || 'open',
      minAge ? Number(minAge) : null,
      maxAge ? Number(maxAge) : null,
      regStartDate || null,
      regEndDate || null,
      regType || 'online',
      JSON.stringify(regRules || {}),
      yatraFee ? Number(yatraFee) : 0.0,
      JSON.stringify(acceptedPaymentOptions || []),
      initialPaymentDeadline || null,
      fullPaymentDeadline || null,
      accommodationType || 'hotel',
      roomSharing || 'Twin Sharing',
      refundModel || 'strict',
      JSON.stringify(refundDeadlines || []),
      deductGatewayCharges !== undefined ? deductGatewayCharges : true,
      exceptionalApprovalRequired !== undefined ? exceptionalApprovalRequired : true,
      refundProcessingDays ? Number(refundProcessingDays) : 15,
      allowSubstitution !== undefined ? allowSubstitution : true,
      substitutionDeadlineDays ? Number(substitutionDeadlineDays) : 7,
      JSON.stringify(substitutionConditions || {}),
      mainTravelSelfArranged !== undefined ? mainTravelSelfArranged : true,
      reportingDeadline || null,
      JSON.stringify(localTransportRules || {}),
      mealPlan || 'all',
      JSON.stringify(dietaryPreferences || {}),
      JSON.stringify(conductGuidelines || {}),
      JSON.stringify(disciplinaryActions || {}),
      minorGuardianConsent !== undefined ? minorGuardianConsent : true,
      requireMedicalAssistance !== undefined ? requireMedicalAssistance : false,
      JSON.stringify(healthRequirements || {}),
      JSON.stringify(coveredForceMajeureEvents || []),
      JSON.stringify(officialCommChannels || []),
      allowPromotionalMedia !== undefined ? allowPromotionalMedia : true,
      separatePromoConsent !== undefined ? separatePromoConsent : true,
      noPhotographyInSanctum !== undefined ? noPhotographyInSanctum : true,
      shareContactWithGroup !== undefined ? shareContactWithGroup : false,
      keepParticipantDataConfidential !== undefined ? keepParticipantDataConfidential : true,
      organizerContactPhone || '+91 98765 43210',
      organizerContactEmail || 'support@yatray.org',
      JSON.stringify(customClauses || []),
      isPublished !== undefined ? isPublished : false,
      formData === undefined ? null : JSON.stringify(formData),
    ];

    const { rows } = await db.query(upsertQuery, values);

    return res.status(200).json({
      success: true,
      message: 'Yatra policies saved successfully.',
      policy: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/yatras/:id/policies (Fetch Policy Document)
exports.getYatraPolicies = async (req, res, next) => {
  try {
    const { id: yatraId } = req.params;

    const { rows } = await db.query(
      'SELECT * FROM yatra_policies WHERE yatra_id = $1',
      [yatraId]
    );

    return res.status(200).json({
      success: true,
      policy: rows[0] || null,
    });
  } catch (error) {
    next(error);
  }
};


// ============================================================================
// ITINERARY CONTROLLERS
// ============================================================================
