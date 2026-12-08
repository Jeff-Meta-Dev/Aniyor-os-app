const db = require('../config/db');

const ALLOWED_CATEGORIES = ['Travel', 'Rest', 'Darshan', 'Food', 'Stay', 'Activity'];

async function getItinerarySnapshot(client, yatraId) {
  const daysResult = await client.query(
    `SELECT
       d.id,
       d.day_number AS "dayNumber",
       d.calendar_date AS "calendarDate",
       d.title,
       d.subtitle,
       d.distance_label AS distance,
       d.day_summary AS "daySummary",
       d.pace_tag AS "paceTag",
       COALESCE(
         json_agg(json_build_object(
           'id', s.id,
           'stopOrder', s.stop_order,
           'time', s.scheduled_time,
           'title', s.title,
           'category', s.category,
           'icon', s.icon,
           'duration', s.duration_label,
           'notes', s.notes,
           'locationName', s.location_name,
           'locationGeo', s.location_geo
         ) ORDER BY s.stop_order) FILTER (WHERE s.id IS NOT NULL),
         '[]'
       ) AS stops
     FROM itinerary_days d
     LEFT JOIN itinerary_stops s ON s.day_id = d.id
     WHERE d.yatra_id = $1
     GROUP BY d.id
     ORDER BY d.day_number`,
    [yatraId]
  );
  const yatraResult = await client.query(
    `SELECT itinerary_overall_summary AS "overallSummary"
     FROM yatras WHERE id = $1`,
    [yatraId]
  );
  return {
    success: true,
    count: daysResult.rows.length,
    itineraryDays: daysResult.rows,
    overallSummary: yatraResult.rows[0]?.overallSummary || '',
  };
}

async function synchronizeItinerary(client, yatraId) {
  await client.query(
    `UPDATE itinerary_days d
     SET day_summary = COALESCE((
       SELECT CASE WHEN COUNT(s.id) > 0
         THEN 'Scheduled: ' || string_agg(s.title, ', ' ORDER BY s.stop_order)
         ELSE 'No activities scheduled yet.'
       END
       FROM itinerary_stops s WHERE s.day_id = d.id
     ), 'No activities scheduled yet.')
     WHERE d.yatra_id = $1`,
    [yatraId]
  );
  await client.query(
    `UPDATE yatras y
     SET itinerary_overall_summary = COALESCE((
       SELECT string_agg(
         'Day ' || d.day_number || ': ' || d.title || ' — ' || COALESCE(d.day_summary, ''),
         E'\\n' ORDER BY d.day_number
       )
       FROM itinerary_days d WHERE d.yatra_id = y.id
     ), '')
     WHERE y.id = $1`,
    [yatraId]
  );
}

async function checkYatraAccess(req, res, write = false) {
  const { rows } = await db.query(
    'SELECT id, leader_id FROM yatras WHERE id = $1',
    [req.params.id]
  );
  const yatra = rows[0];
  if (!yatra) {
    res.status(404).json({ success: false, message: 'Yatra not found.' });
    return null;
  }
  if (req.user.role === 'admin' || yatra.leader_id === req.user.id) return yatra;
  if (write) {
    res.status(403).json({
      success: false,
      message: 'Only this Yatra’s leader can edit its itinerary.',
    });
    return null;
  }
  const member = await db.query(
    'SELECT 1 FROM yatra_members WHERE yatra_id = $1 AND user_id = $2',
    [yatra.id, req.user.id]
  );
  if (!member.rows.length) {
    res.status(403).json({
      success: false,
      message: 'You are not a member of this Yatra.',
    });
    return null;
  }
  return yatra;
}

function validateStop(stop) {
  return (
    typeof stop.time === 'string' &&
    !!stop.time.trim() &&
    typeof stop.title === 'string' &&
    !!stop.title.trim() &&
    stop.title.trim().length <= 200 &&
    typeof stop.duration === 'string' &&
    !!stop.duration.trim() &&
    ALLOWED_CATEGORIES.includes(stop.category) &&
    (stop.notes === undefined || typeof stop.notes === 'string') &&
    (stop.icon === undefined || typeof stop.icon === 'string')
  );
}

async function normalizeStopOrder(client, dayId) {
  const { rows } = await client.query(
    'SELECT id FROM itinerary_stops WHERE day_id = $1 ORDER BY stop_order, id',
    [dayId]
  );
  await client.query(
    'UPDATE itinerary_stops SET stop_order = -stop_order WHERE day_id = $1',
    [dayId]
  );
  for (const [index, stop] of rows.entries()) {
    await client.query(
      'UPDATE itinerary_stops SET stop_order = $1 WHERE id = $2',
      [index + 1, stop.id]
    );
  }
}

exports.getYatraItinerary = async (req, res, next) => {
  try {
    if (!(await checkYatraAccess(req, res))) return;
    return res.status(200).json(await getItinerarySnapshot(db, req.params.id));
  } catch (error) {
    next(error);
  }
};

exports.addStopToDay = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const { dayNumber, time, title, category, icon, duration, notes } = req.body || {};
    if (!Number.isInteger(dayNumber) || dayNumber < 1 || !validateStop({
      time, title, category, icon, duration, notes,
    })) {
      return res.status(400).json({
        success: false,
        message: 'Valid day number and activity details are required.',
      });
    }

    const result = await db.transaction(async (client) => {
      const dayResult = await client.query(
        'SELECT id FROM itinerary_days WHERE yatra_id = $1 AND day_number = $2 FOR UPDATE',
        [yatra.id, dayNumber]
      );
      if (!dayResult.rows.length) return { dayNotFound: true };
      const dayId = dayResult.rows[0].id;
      const orderResult = await client.query(
        'SELECT COALESCE(MAX(stop_order), 0) + 1 AS next_order FROM itinerary_stops WHERE day_id = $1',
        [dayId]
      );
      const stopResult = await client.query(
        `INSERT INTO itinerary_stops
           (day_id, stop_order, scheduled_time, title, category, icon,
            duration_label, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [
          dayId,
          orderResult.rows[0].next_order,
          time.trim(),
          title.trim(),
          category,
          icon?.trim() || '🙏',
          duration.trim(),
          notes?.trim() || '',
        ]
      );
      await synchronizeItinerary(client, yatra.id);
      return { stop: stopResult.rows[0] };
    });
    if (result.dayNotFound) {
      return res.status(404).json({
        success: false,
        message: `Day ${dayNumber} does not exist.`,
      });
    }
    return res.status(201).json({ success: true, stop: result.stop });
  } catch (error) {
    next(error);
  }
};

exports.updateStopInDay = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const dayNumber = Number(req.params.dayNumber);
    const { time, title, category, icon, duration, notes } = req.body || {};
    if (
      !Number.isInteger(dayNumber) ||
      dayNumber < 1 ||
      !validateStop({ time, title, category, icon, duration, notes })
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid day number and activity details are required.',
      });
    }

    const result = await db.transaction(async (client) => {
      const dayResult = await client.query(
        'SELECT id FROM itinerary_days WHERE yatra_id = $1 AND day_number = $2 FOR UPDATE',
        [yatra.id, dayNumber]
      );
      if (!dayResult.rows.length) return { dayNotFound: true };
      const dayId = dayResult.rows[0].id;
      const stopResult = await client.query(
        `UPDATE itinerary_stops
         SET scheduled_time = $1, title = $2, category = $3,
             icon = COALESCE($4, icon), duration_label = $5, notes = $6,
             image_url = NULL, image_attribution = NULL, place_public_url = NULL,
             location_name = NULL, location_geo = '{}'::jsonb
         WHERE day_id = $7 AND id::text = $8
         RETURNING *`,
        [
          time.trim(),
          title.trim(),
          category,
          icon?.trim() || null,
          duration.trim(),
          notes?.trim() || '',
          dayId,
          req.params.stopId,
        ]
      );
      if (!stopResult.rows.length) return { stopNotFound: true };
      await synchronizeItinerary(client, yatra.id);
      return { stop: stopResult.rows[0] };
    });
    if (result.dayNotFound) {
      return res.status(404).json({
        success: false,
        message: `Day ${dayNumber} does not exist.`,
      });
    }
    if (result.stopNotFound) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found in this day.',
      });
    }
    return res.status(200).json({ success: true, stop: result.stop });
  } catch (error) {
    next(error);
  }
};

exports.removeStopFromDay = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const dayNumber = Number(req.params.dayNumber);
    if (!Number.isInteger(dayNumber) || dayNumber < 1) {
      return res.status(400).json({
        success: false,
        message: 'A valid day number is required.',
      });
    }

    const result = await db.transaction(async (client) => {
      const dayResult = await client.query(
        'SELECT id FROM itinerary_days WHERE yatra_id = $1 AND day_number = $2 FOR UPDATE',
        [yatra.id, dayNumber]
      );
      if (!dayResult.rows.length) return { dayNotFound: true };
      const dayId = dayResult.rows[0].id;
      const deleted = await client.query(
        'DELETE FROM itinerary_stops WHERE day_id = $1 AND id::text = $2 RETURNING id',
        [dayId, req.params.stopId]
      );
      if (!deleted.rows.length) return { stopNotFound: true };
      await normalizeStopOrder(client, dayId);
      await synchronizeItinerary(client, yatra.id);
      return { removed: true };
    });
    if (result.dayNotFound) {
      return res.status(404).json({
        success: false,
        message: `Day ${dayNumber} does not exist.`,
      });
    }
    if (result.stopNotFound) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found in this day.',
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Activity removed from the day.',
    });
  } catch (error) {
    next(error);
  }
};

exports.moveStopInDay = async (req, res, next) => {
  try {
    const yatra = await checkYatraAccess(req, res, true);
    if (!yatra) return;
    const dayNumber = Number(req.params.dayNumber);
    const { direction } = req.body || {};
    if (!Number.isInteger(dayNumber) || dayNumber < 1) {
      return res.status(400).json({
        success: false,
        message: 'A valid day number is required.',
      });
    }
    if (direction !== 'up' && direction !== 'down') {
      return res.status(400).json({
        success: false,
        message: 'Direction must be "up" or "down".',
      });
    }

    const result = await db.transaction(async (client) => {
      const dayResult = await client.query(
        'SELECT id FROM itinerary_days WHERE yatra_id = $1 AND day_number = $2 FOR UPDATE',
        [yatra.id, dayNumber]
      );
      if (!dayResult.rows.length) return { dayNotFound: true };
      const dayId = dayResult.rows[0].id;
      const stopsResult = await client.query(
        `SELECT id, stop_order AS "stopOrder" FROM itinerary_stops
         WHERE day_id = $1 ORDER BY stop_order, id`,
        [dayId]
      );
      const stops = stopsResult.rows;
      const currentIndex = stops.findIndex((stop) => stop.id === req.params.stopId);
      if (currentIndex === -1) return { stopNotFound: true };
      const nextIndex = currentIndex + (direction === 'up' ? -1 : 1);
      if (nextIndex < 0 || nextIndex >= stops.length) {
        return { moved: false, stopOrder: stops[currentIndex].stopOrder };
      }

      [stops[currentIndex], stops[nextIndex]] = [stops[nextIndex], stops[currentIndex]];
      await client.query(
        'UPDATE itinerary_stops SET stop_order = -stop_order WHERE day_id = $1',
        [dayId]
      );
      for (const [index, stop] of stops.entries()) {
        await client.query(
          'UPDATE itinerary_stops SET stop_order = $1 WHERE id = $2',
          [index + 1, stop.id]
        );
      }
      await synchronizeItinerary(client, yatra.id);
      return { moved: true, stopOrder: nextIndex + 1 };
    });
    if (result.dayNotFound) {
      return res.status(404).json({
        success: false,
        message: `Day ${dayNumber} does not exist.`,
      });
    }
    if (result.stopNotFound) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found in this day.',
      });
    }
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};
