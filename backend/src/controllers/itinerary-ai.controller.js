const db = require('../config/db');
const { generateItinerary } = require('../services/itineraryGenerator');

const activeYatraGenerations = new Set();

function itineraryDate(startDate, dayIndex) {
  const parsed = startDate instanceof Date
    ? new Date(startDate)
    : new Date(`${String(startDate).slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('The Yatra start date is invalid; itinerary dates cannot be calculated.');
  }
  parsed.setUTCDate(parsed.getUTCDate() + dayIndex);
  return parsed.toISOString().slice(0, 10);
}

function selectedExperienceNames(experiences) {
  if (!Array.isArray(experiences) || experiences.length > 40) {
    const error = new Error('Selected experiences must be a list of up to 40 places or activities.');
    error.status = 400;
    throw error;
  }

  return experiences.map((experience) => {
    const name = typeof experience === 'string' ? experience : experience?.name;
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 200) {
      const error = new Error('Each selected experience must have a name of 200 characters or fewer.');
      error.status = 400;
      throw error;
    }
    return name.trim();
  });
}

exports.generateAiItinerary = async (req, res, next) => {
  const { id: yatraId } = req.params;
  let generationLockAcquired = false;
  try {
    const yatraResult = await db.query(
      `SELECT id, leader_id, title, destination, duration_days, start_date, end_date,
              selected_experiences, itinerary_pace
       FROM yatras WHERE id = $1`,
      [yatraId]
    );
    const yatra = yatraResult.rows[0];
    if (!yatra) {
      return res.status(404).json({ success: false, message: 'Yatra not found.' });
    }
    if (req.user.role !== 'admin' && yatra.leader_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only this Yatra’s leader can generate its itinerary.',
      });
    }
    if (activeYatraGenerations.has(yatraId)) {
      return res.status(409).json({
        success: false,
        message: 'An itinerary is already being generated for this Yatra. Please wait for it to finish.',
      });
    }

    activeYatraGenerations.add(yatraId);
    generationLockAcquired = true;

    const request = req.body || {};
    const experiences = request.selectedExperiences ?? yatra.selected_experiences ?? [];
    const selectedExperiences = selectedExperienceNames(experiences);
    const pace = request.pace ?? yatra.itinerary_pace ?? 'Balanced pace';
    if (typeof pace !== 'string' || pace.length > 32) {
      return res.status(400).json({
        success: false,
        message: 'Itinerary pace must be a label of 32 characters or fewer.',
      });
    }

    const generated = await generateItinerary({ yatra, selectedExperiences, pace });
    const itineraryDays = await db.transaction(async (client) => {
      await client.query('DELETE FROM itinerary_days WHERE yatra_id = $1', [yatraId]);
      const savedDays = [];

      for (const day of generated.itineraryDays) {
        const calendarDate = itineraryDate(yatra.start_date, day.dayNumber - 1);
        const dayResult = await client.query(
          `INSERT INTO itinerary_days
             (yatra_id, day_number, calendar_date, title, subtitle, distance_label,
              day_summary, pace_tag)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id`,
          [
            yatraId,
            day.dayNumber,
            calendarDate,
            day.title,
            day.area,
            day.distance,
            day.daySummary,
            pace,
          ]
        );
        const dayId = dayResult.rows[0].id;
        const stops = [];

        for (const [index, stop] of day.stops.entries()) {
          const stopResult = await client.query(
            `INSERT INTO itinerary_stops
               (day_id, stop_order, scheduled_time, title, category, icon,
                duration_label, notes, location_name)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id`,
            [
              dayId,
              index + 1,
              stop.time,
              stop.title,
              stop.category,
              stop.icon,
              stop.duration,
              stop.notes,
              stop.locationName,
            ]
          );
          stops.push({
            id: stopResult.rows[0].id,
            stopOrder: index + 1,
            time: stop.time,
            title: stop.title,
            category: stop.category,
            icon: stop.icon,
            duration: stop.duration,
            notes: stop.notes,
            locationName: stop.locationName,
          });
        }

        savedDays.push({
          id: dayId,
          dayNumber: day.dayNumber,
          calendarDate,
          title: day.title,
          subtitle: day.area,
          distance: day.distance,
          daySummary: day.daySummary,
          paceTag: pace,
          stops,
        });
      }

      await client.query(
        `UPDATE yatras
         SET selected_experiences = $1::jsonb,
             itinerary_pace = $2,
             is_ai_generated = TRUE,
             itinerary_overall_summary = $3,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $4`,
        [JSON.stringify(experiences), pace, generated.overallSummary, yatraId]
      );
      return savedDays;
    });

    return res.status(200).json({
      success: true,
      count: itineraryDays.length,
      itineraryDays,
      overallSummary: generated.overallSummary,
      message: 'Itinerary generated. Confirm local opening hours and travel times before departure.',
    });
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  } finally {
    if (generationLockAcquired) activeYatraGenerations.delete(yatraId);
  }
};
