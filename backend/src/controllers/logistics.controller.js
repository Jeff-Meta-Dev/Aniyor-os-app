const db = require('../config/db');

const TRANSPORT_MODES = [
  'minibus',
  'car_taxi',
  'auto_rickshaw',
  'bus',
  'train',
  'flight',
  'walk',
];
const LOGISTICS_STATUSES = [
  'to_be_booked',
  'not_booked',
  'booked',
  'confirmed',
  'cancelled',
];
const LODGING_TYPES = ['ashram', 'hotel', 'homestay', 'dormitory'];
const ROOM_TIERS = ['deluxe_ac', 'standard_ac', 'dormitory_hall', 'non_ac_basic'];
const PAYMENT_MODES = ['upi', 'cash_ashram', 'imps_neft', 'card_pos', 'gateway_link'];

async function checkYatraAccess(req, res, write = false) {
  const { id } = req.params;
  const { rows } = await db.query(
    'SELECT id, leader_id FROM yatras WHERE id = $1',
    [id]
  );
  const yatra = rows[0];
  if (!yatra) {
    res.status(404).json({ success: false, message: 'Yatra not found.' });
    return null;
  }

  if (yatra.leader_id === req.user.id || req.user.role === 'admin') {
    return yatra;
  }

  if (write) {
    res.status(403).json({ success: false, message: 'Only the Yatra leader can edit logistics.' });
    return null;
  }

  const membership = await db.query(
    'SELECT id FROM yatra_members WHERE yatra_id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (!membership.rows.length) {
    res.status(403).json({ success: false, message: 'You are not a member of this Yatra.' });
    return null;
  }
  return yatra;
}

function requiredText(value, label, maxLength) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    return `${label} is required and must be at most ${maxLength} characters.`;
  }
  return null;
}

function optionalText(value, label, maxLength) {
  if (value !== undefined && value !== null &&
      (typeof value !== 'string' || value.length > maxLength)) {
    return `${label} must be at most ${maxLength} characters.`;
  }
  return null;
}

function positiveNumber(value, label, { integer = false, allowZero = false } = {}) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) ||
      (integer && !Number.isInteger(parsed)) ||
      (allowZero ? parsed < 0 : parsed <= 0)) {
    return { error: `${label} must be a valid ${integer ? 'whole number' : 'number'}.` };
  }
  return { value: parsed };
}

function mapTransport(row) {
  return {
    id: row.id,
    dayNumber: row.day_number,
    title: row.title,
    subtitle: row.subtitle,
    mode: row.mode,
    vehicleModel: row.vehicle_model,
    vehicleVariant: row.vehicle_variant,
    travelsAgency: row.travels_agency,
    status: row.status,
    departureTime: row.departure_time,
    arrivalTime: row.arrival_time,
    durationLabel: row.duration_label,
    routeName: row.route_name,
    pickupPoint: row.pickup_point,
    dropoffPoint: row.dropoff_point,
    stoppages: row.stoppages || [],
    groupSize: row.group_size,
    luggageSpaceBags: row.luggage_space_bags,
    estimatedFare: Number(row.estimated_fare),
    fareAutoSplitPerYatri: Number(row.fare_auto_split_per_yatri),
    fareStatus: row.fare_status,
    driverName: row.driver_name,
    driverAgency: row.driver_agency,
    driverPhone: row.driver_phone,
    driverInstructions: row.driver_instructions,
  };
}

function mapRoom(row) {
  return {
    id: row.id,
    accommodationId: row.accommodation_id,
    roomNumber: row.room_number,
    floorWing: row.floor_wing,
    tier: row.tier,
    capacityBeds: row.capacity_beds,
    beddingFormat: row.bedding_format,
    isAssigned: row.is_assigned,
    assignedGroupName: row.assigned_group_name,
    assignedGuestsCount: row.assigned_guests_count,
    specialNotes: row.special_notes,
  };
}

function mapPayment(row) {
  return {
    id: row.id,
    accommodationId: row.accommodation_id,
    transportId: row.transport_id,
    amount: Number(row.amount),
    paymentMode: row.payment_mode,
    referenceId: row.reference_id,
    paymentDate: row.payment_date,
    paidByNote: row.paid_by_note,
    receiptAttachmentUrl: row.receipt_attachment_url,
  };
}

function mapAccommodation(row, rooms, payments) {
  return {
    id: row.id,
    propertyName: row.property_name,
    locationAddress: row.location_address,
    lodgingType: row.lodging_type,
    status: row.status,
    photos: row.photos || [],
    checkInDate: row.check_in_date,
    checkInTime: row.check_in_time,
    checkOutDate: row.check_out_date,
    checkOutTime: row.check_out_time,
    nightsCount: row.nights_count,
    curfewRules: row.curfew_rules,
    amenities: row.amenities || [],
    caretakerName: row.caretaker_name,
    caretakerRole: row.caretaker_role,
    caretakerPhone: row.caretaker_phone,
    specialRequests: row.special_requests,
    totalTariff: Number(row.total_tariff),
    advancePaid: Number(row.advance_paid),
    balanceDue: Number(row.balance_due),
    rooms: rooms.filter((room) => room.accommodationId === row.id),
    payments: payments.filter((payment) => payment.accommodationId === row.id),
  };
}

exports.getYatraLogistics = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res);
    if (!yatra) return;

    const [transportsResult, accommodationsResult, roomsResult, paymentsResult] =
      await Promise.all([
        db.query(
          `SELECT t.*, d.day_number
           FROM prebooked_transport t
           LEFT JOIN itinerary_days d ON d.id = t.day_id
           WHERE t.yatra_id = $1
           ORDER BY d.day_number NULLS LAST, t.created_at ASC`,
          [yatra.id]
        ),
        db.query(
          'SELECT * FROM prebooked_accommodations WHERE yatra_id = $1 ORDER BY created_at ASC',
          [yatra.id]
        ),
        db.query(
          `SELECT r.* FROM room_allocations r
           JOIN prebooked_accommodations a ON a.id = r.accommodation_id
           WHERE a.yatra_id = $1
           ORDER BY r.room_number`,
          [yatra.id]
        ),
        db.query(
          'SELECT * FROM payment_records WHERE yatra_id = $1 ORDER BY payment_date DESC',
          [yatra.id]
        ),
      ]);

    const rooms = roomsResult.rows.map(mapRoom);
    const payments = paymentsResult.rows.map(mapPayment);
    return res.status(200).json({
      success: true,
      transports: transportsResult.rows.map(mapTransport),
      accommodations: accommodationsResult.rows.map((row) =>
        mapAccommodation(row, rooms, payments)
      ),
      payments,
    });
  } catch (error) {
    next(error);
  }
};

exports.saveTransport = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const input = req.body;
    const invalidText = [
      requiredText(input.title, 'Title', 200),
      optionalText(input.subtitle, 'Subtitle', 255),
      optionalText(input.vehicleModel, 'Vehicle model', 120),
      optionalText(input.vehicleVariant, 'Vehicle variant', 120),
      optionalText(input.travelsAgency, 'Travel agency', 120),
      optionalText(input.departureTime, 'Departure time', 10),
      optionalText(input.arrivalTime, 'Arrival time', 10),
      optionalText(input.durationLabel, 'Duration', 32),
      optionalText(input.routeName, 'Route', 200),
      optionalText(input.pickupPoint, 'Pickup point', 255),
      optionalText(input.dropoffPoint, 'Drop-off point', 255),
      optionalText(input.driverName, 'Driver name', 120),
      optionalText(input.driverAgency, 'Driver agency', 120),
      optionalText(input.driverPhone, 'Driver phone', 20),
      optionalText(input.driverInstructions, 'Driver instructions', 5000),
      optionalText(input.fareStatus, 'Fare status', 32),
    ].find(Boolean);
    if (invalidText) {
      return res.status(400).json({ success: false, message: invalidText });
    }

    const mode = input.mode || 'minibus';
    const status = input.status || 'to_be_booked';
    if (!TRANSPORT_MODES.includes(mode) || !LOGISTICS_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid transport mode or status.' });
    }

    const groupSize = positiveNumber(input.groupSize ?? 1, 'Group size', {
      integer: true,
    });
    const luggageSpaceBags = positiveNumber(input.luggageSpaceBags ?? 0, 'Luggage capacity', {
      integer: true,
      allowZero: true,
    });
    const estimatedFare = positiveNumber(input.estimatedFare ?? 0, 'Estimated fare', {
      allowZero: true,
    });
    const splitFare = positiveNumber(input.fareAutoSplitPerYatri ?? 0, 'Split fare', {
      allowZero: true,
    });
    const numberError = [groupSize, luggageSpaceBags, estimatedFare, splitFare]
      .find((result) => result.error);
    if (numberError) {
      return res.status(400).json({ success: false, message: numberError.error });
    }

    let dayId = null;
    if (input.dayNumber !== undefined && input.dayNumber !== null) {
      const dayNumber = positiveNumber(input.dayNumber, 'Day number', { integer: true });
      if (dayNumber.error) {
        return res.status(400).json({ success: false, message: dayNumber.error });
      }
      const dayResult = await db.query(
        'SELECT id FROM itinerary_days WHERE yatra_id = $1 AND day_number = $2',
        [yatra.id, dayNumber.value]
      );
      if (!dayResult.rows.length) {
        return res.status(404).json({ success: false, message: 'Itinerary day not found.' });
      }
      dayId = dayResult.rows[0].id;
    }

    const stoppages = Array.isArray(input.stoppages)
      ? input.stoppages.filter((stop) => typeof stop === 'string').map((stop) => stop.trim()).filter(Boolean)
      : [];
    let result;
    if (input.id) {
      result = await db.query(
        `UPDATE prebooked_transport SET
           day_id = $3, title = $4, subtitle = $5, mode = $6, vehicle_model = $7,
           vehicle_variant = $8, travels_agency = $9, status = $10, departure_time = $11,
           arrival_time = $12, duration_label = $13, route_name = $14, pickup_point = $15,
           dropoff_point = $16, stoppages = $17::jsonb, group_size = $18,
           luggage_space_bags = $19, estimated_fare = $20,
           fare_auto_split_per_yatri = $21, fare_status = $22, driver_name = $23,
           driver_agency = $24, driver_phone = $25, driver_instructions = $26,
           updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND yatra_id = $2 RETURNING *`,
        [
          input.id, yatra.id, dayId, input.title.trim(), input.subtitle || null, mode,
          input.vehicleModel || null, input.vehicleVariant || null, input.travelsAgency || null,
          status, input.departureTime || null, input.arrivalTime || null,
          input.durationLabel || null, input.routeName || null, input.pickupPoint || null,
          input.dropoffPoint || null, JSON.stringify(stoppages), groupSize.value,
          luggageSpaceBags.value, estimatedFare.value, splitFare.value,
          input.fareStatus || 'TO BE BOOKED', input.driverName || null,
          input.driverAgency || null, input.driverPhone || null,
          input.driverInstructions || null,
        ]
      );
      if (!result.rows.length) {
        return res.status(404).json({ success: false, message: 'Transport booking not found.' });
      }
    } else {
      result = await db.query(
        `INSERT INTO prebooked_transport (
           yatra_id, day_id, title, subtitle, mode, vehicle_model, vehicle_variant,
           travels_agency, status, departure_time, arrival_time, duration_label,
           route_name, pickup_point, dropoff_point, stoppages, group_size,
           luggage_space_bags, estimated_fare, fare_auto_split_per_yatri, fare_status,
           driver_name, driver_agency, driver_phone, driver_instructions
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
           $16::jsonb, $17, $18, $19, $20, $21, $22, $23, $24, $25
         ) RETURNING *`,
        [
          yatra.id, dayId, input.title.trim(), input.subtitle || null, mode,
          input.vehicleModel || null, input.vehicleVariant || null, input.travelsAgency || null,
          status, input.departureTime || null, input.arrivalTime || null,
          input.durationLabel || null, input.routeName || null, input.pickupPoint || null,
          input.dropoffPoint || null, JSON.stringify(stoppages), groupSize.value,
          luggageSpaceBags.value, estimatedFare.value, splitFare.value,
          input.fareStatus || 'TO BE BOOKED', input.driverName || null,
          input.driverAgency || null, input.driverPhone || null,
          input.driverInstructions || null,
        ]
      );
    }

    return res.status(input.id ? 200 : 201).json({
      success: true,
      transport: mapTransport({ ...result.rows[0], day_number: input.dayNumber || null }),
    });
  } catch (error) {
    next(error);
  }
};

exports.saveAccommodation = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const input = req.body;
    const invalidText = [
      requiredText(input.propertyName, 'Property name', 200),
      optionalText(input.locationAddress, 'Address', 255),
      optionalText(input.checkInTime, 'Check-in time', 10),
      optionalText(input.checkOutTime, 'Check-out time', 10),
      optionalText(input.curfewRules, 'Curfew rules', 120),
      optionalText(input.caretakerName, 'Caretaker name', 120),
      optionalText(input.caretakerRole, 'Caretaker role', 120),
      optionalText(input.caretakerPhone, 'Caretaker phone', 20),
      optionalText(input.specialRequests, 'Special requests', 5000),
    ].find(Boolean);
    if (invalidText) {
      return res.status(400).json({ success: false, message: invalidText });
    }

    const lodgingType = input.lodgingType || 'hotel';
    const status = input.status || 'to_be_booked';
    if (!LODGING_TYPES.includes(lodgingType) || !LOGISTICS_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid lodging type or status.' });
    }
    const nights = positiveNumber(input.nightsCount ?? 1, 'Nights', { integer: true });
    const tariff = positiveNumber(input.totalTariff ?? 0, 'Total tariff', { allowZero: true });
    if (nights.error || tariff.error) {
      return res.status(400).json({ success: false, message: nights.error || tariff.error });
    }
    const amenities = Array.isArray(input.amenities)
      ? input.amenities.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
      : [];

    const values = [
      yatra.id, input.propertyName.trim(), input.locationAddress || null, lodgingType, status,
      input.checkInDate || null, input.checkInTime || null, input.checkOutDate || null,
      input.checkOutTime || null, nights.value, input.curfewRules || null,
      JSON.stringify(amenities), input.caretakerName || null, input.caretakerRole || null,
      input.caretakerPhone || null, input.specialRequests || null, tariff.value,
    ];
    let result;
    if (input.id) {
      result = await db.query(
        `UPDATE prebooked_accommodations SET
           property_name = $3, location_address = $4, lodging_type = $5, status = $6,
           check_in_date = $7, check_in_time = $8, check_out_date = $9, check_out_time = $10,
           nights_count = $11, curfew_rules = $12, amenities = $13::jsonb,
           caretaker_name = $14, caretaker_role = $15, caretaker_phone = $16,
           special_requests = $17, total_tariff = $18,
           balance_due = GREATEST($18 - advance_paid, 0), updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND yatra_id = $2 RETURNING *`,
        [input.id, yatra.id, ...values.slice(1)]
      );
      if (!result.rows.length) {
        return res.status(404).json({ success: false, message: 'Accommodation not found.' });
      }
    } else {
      result = await db.query(
        `INSERT INTO prebooked_accommodations (
           yatra_id, property_name, location_address, lodging_type, status, check_in_date,
           check_in_time, check_out_date, check_out_time, nights_count, curfew_rules,
           amenities, caretaker_name, caretaker_role, caretaker_phone, special_requests,
           total_tariff, advance_paid, balance_due
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb,
           $13, $14, $15, $16, $17, 0, $17
         ) RETURNING *`,
        values
      );
    }

    return res.status(input.id ? 200 : 201).json({
      success: true,
      accommodation: mapAccommodation(result.rows[0], [], []),
    });
  } catch (error) {
    next(error);
  }
};

exports.saveRoomAllocation = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const input = req.body;
    const invalidText = [
      requiredText(input.roomNumber, 'Room number', 64),
      optionalText(input.floorWing, 'Floor or wing', 64),
      optionalText(input.beddingFormat, 'Bedding format', 64),
      optionalText(input.assignedGroupName, 'Assigned group', 120),
      optionalText(input.specialNotes, 'Special notes', 255),
    ].find(Boolean);
    if (invalidText) {
      return res.status(400).json({ success: false, message: invalidText });
    }
    if (!ROOM_TIERS.includes(input.tier || 'deluxe_ac')) {
      return res.status(400).json({ success: false, message: 'Invalid room tier.' });
    }
    const capacity = positiveNumber(input.capacityBeds ?? 4, 'Room capacity', { integer: true });
    const assignedGuests = positiveNumber(input.assignedGuestsCount ?? 0, 'Assigned guests', {
      integer: true,
      allowZero: true,
    });
    if (capacity.error || assignedGuests.error) {
      return res.status(400).json({ success: false, message: capacity.error || assignedGuests.error });
    }
    if (assignedGuests.value > capacity.value) {
      return res.status(400).json({
        success: false,
        message: 'Assigned guests cannot exceed room capacity.',
      });
    }
    const accommodation = await db.query(
      'SELECT id FROM prebooked_accommodations WHERE id = $1 AND yatra_id = $2',
      [input.accommodationId, yatra.id]
    );
    if (!accommodation.rows.length) {
      return res.status(404).json({ success: false, message: 'Accommodation not found.' });
    }
    const values = [
      input.accommodationId, input.roomNumber.trim(), input.floorWing || null,
      input.tier || 'deluxe_ac', capacity.value, input.beddingFormat || null,
      assignedGuests.value > 0, input.assignedGroupName || null, assignedGuests.value,
      input.specialNotes || null,
    ];
    let result;
    if (input.id) {
      result = await db.query(
        `UPDATE room_allocations SET room_number = $3, floor_wing = $4, tier = $5,
           capacity_beds = $6, bedding_format = $7, is_assigned = $8,
           assigned_group_name = $9, assigned_guests_count = $10, special_notes = $11,
           updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND accommodation_id = $2 RETURNING *`,
        [input.id, input.accommodationId, ...values.slice(1)]
      );
      if (!result.rows.length) {
        return res.status(404).json({ success: false, message: 'Room allocation not found.' });
      }
    } else {
      result = await db.query(
        `INSERT INTO room_allocations (
           accommodation_id, room_number, floor_wing, tier, capacity_beds,
           bedding_format, is_assigned, assigned_group_name, assigned_guests_count,
           special_notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        values
      );
    }
    return res.status(input.id ? 200 : 201).json({
      success: true,
      room: mapRoom(result.rows[0]),
    });
  } catch (error) {
    next(error);
  }
};

exports.recordAccommodationPayment = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const input = req.body;
    const referenceError = requiredText(input.referenceId, 'Reference ID', 120);
    if (referenceError) {
      return res.status(400).json({ success: false, message: referenceError });
    }
    const amount = positiveNumber(input.amount, 'Payment amount');
    if (amount.error) {
      return res.status(400).json({ success: false, message: amount.error });
    }
    const paymentMode = input.paymentMode || 'upi';
    if (!PAYMENT_MODES.includes(paymentMode)) {
      return res.status(400).json({ success: false, message: 'Invalid payment mode.' });
    }
    const noteError = optionalText(input.paidByNote, 'Payment note', 255);
    const receiptError = optionalText(input.receiptAttachmentUrl, 'Receipt URL', 2000);
    if (noteError || receiptError) {
      return res.status(400).json({ success: false, message: noteError || receiptError });
    }
    const accommodation = await db.query(
      'SELECT id FROM prebooked_accommodations WHERE id = $1 AND yatra_id = $2',
      [input.accommodationId, yatra.id]
    );
    if (!accommodation.rows.length) {
      return res.status(404).json({ success: false, message: 'Accommodation not found.' });
    }

    const payment = await db.transaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO payment_records (
           accommodation_id, yatra_id, amount, payment_mode, reference_id,
           paid_by_note, receipt_attachment_url
         ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [
          input.accommodationId, yatra.id, amount.value, paymentMode,
          input.referenceId.trim(), input.paidByNote || null,
          input.receiptAttachmentUrl || null,
        ]
      );
      await client.query(
        `UPDATE prebooked_accommodations SET
           advance_paid = COALESCE(advance_paid, 0) + $2,
           balance_due = GREATEST(total_tariff - (COALESCE(advance_paid, 0) + $2), 0),
           updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [input.accommodationId, amount.value]
      );
      return rows[0];
    });
    return res.status(201).json({ success: true, payment: mapPayment(payment) });
  } catch (error) {
    next(error);
  }
};
