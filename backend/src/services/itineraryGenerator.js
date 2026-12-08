const { GoogleGenAI, Type } = require('@google/genai');

const GEMINI_MODEL = 'gemini-3.1-flash-lite';
const VISIT_CATEGORIES = ['Darshan', 'Activity'];

const stopSchema = {
  type: Type.OBJECT,
  properties: {
    time: { type: Type.STRING },
    title: { type: Type.STRING },
    area: { type: Type.STRING },
    category: { type: Type.STRING, enum: VISIT_CATEGORIES },
    icon: { type: Type.STRING },
    duration: { type: Type.STRING },
    notes: { type: Type.STRING },
    locationName: { type: Type.STRING },
  },
  required: ['time', 'title', 'area', 'category', 'icon', 'duration', 'notes', 'locationName'],
};

const itinerarySchema = {
  type: Type.OBJECT,
  properties: {
    overallSummary: { type: Type.STRING },
    itineraryDays: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          area: { type: Type.STRING },
          distance: { type: Type.STRING },
          daySummary: { type: Type.STRING },
          stops: { type: Type.ARRAY, items: stopSchema },
        },
        required: ['dayNumber', 'title', 'area', 'distance', 'daySummary', 'stops'],
      },
    },
  },
  required: ['overallSummary', 'itineraryDays'],
};

function invalidItinerary(message) {
  const error = new Error(`The itinerary service returned invalid data: ${message}`);
  error.status = 502;
  return error;
}

function normalizeGeneratedItinerary(text, durationDays) {
  let generated;
  try {
    generated = JSON.parse(text);
  } catch {
    throw invalidItinerary('expected JSON.');
  }

  if (
    !generated ||
    typeof generated.overallSummary !== 'string' ||
    !generated.overallSummary.trim() ||
    !Array.isArray(generated.itineraryDays) ||
    generated.itineraryDays.length !== durationDays ||
    generated.itineraryDays.some((day) => !day || !Number.isInteger(day.dayNumber))
  ) {
    throw invalidItinerary(`expected exactly ${durationDays} itinerary days.`);
  }

  const days = [...generated.itineraryDays].sort((a, b) => a.dayNumber - b.dayNumber);
  for (const [index, day] of days.entries()) {
    if (
      day.dayNumber !== index + 1 ||
      typeof day.title !== 'string' ||
      !day.title.trim() ||
      day.title.length > 200 ||
      typeof day.area !== 'string' ||
      !day.area.trim() ||
      day.area.length > 255 ||
      typeof day.distance !== 'string' ||
      day.distance.length > 100 ||
      typeof day.daySummary !== 'string' ||
      !Array.isArray(day.stops) ||
      day.stops.length < 5 ||
      day.stops.length > 6
    ) {
      throw invalidItinerary(`day ${index + 1} is incomplete or out of sequence.`);
    }

    const placeNames = new Set();
    for (const stop of day.stops) {
      if (
        !stop ||
        typeof stop.title !== 'string' ||
        !stop.title.trim() ||
        stop.title.length > 200 ||
        typeof stop.area !== 'string' ||
        stop.area.trim().toLowerCase() !== day.area.trim().toLowerCase() ||
        typeof stop.locationName !== 'string' ||
        !stop.locationName.trim() ||
        stop.locationName.length > 255 ||
        typeof stop.time !== 'string' ||
        !stop.time.trim() ||
        stop.time.length > 32 ||
        typeof stop.duration !== 'string' ||
        !stop.duration.trim() ||
        stop.duration.length > 32 ||
        !VISIT_CATEGORIES.includes(stop.category) ||
        typeof stop.icon !== 'string' ||
        stop.icon.length > 16 ||
        typeof stop.notes !== 'string'
      ) {
        throw invalidItinerary(`day ${index + 1} contains an incomplete place.`);
      }
      const placeName = stop.title.trim().toLowerCase();
      if (placeNames.has(placeName)) {
        throw invalidItinerary(`day ${index + 1} contains duplicate places.`);
      }
      placeNames.add(placeName);
    }
  }

  return {
    overallSummary: generated.overallSummary.slice(0, 4000),
    itineraryDays: days,
  };
}

async function generateItinerary({ yatra, selectedExperiences, pace }) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY must be configured to generate itineraries.');
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: `Create a ${yatra.duration_days}-day itinerary of places to visit for this trip:
${JSON.stringify({
  destination: yatra.destination,
  title: yatra.title,
  startDate: yatra.start_date,
  endDate: yatra.end_date,
  pace,
    selectedExperiences,
}, null, 2)}

Provide exactly 5 or 6 different visitable places for every day. Do not count meals, transport, or rest as places. Group the places in one nearby neighborhood/locality for that day, minimize travel between stops, and avoid mixing distant towns. Give every day one locality in "area" and set every stop's "area" to that exact same locality. Use "Darshan" or "Activity" categories. Make "locationName" a search-friendly place name with its locality and destination so Ola Maps can find it. Arrange stops in a sensible visit order. Suggest well-known places; do not invent exact opening times, access rules, or precise distances. Use broad time labels (Morning/Afternoon/Evening) and note that current details should be checked locally.

Return only JSON matching the supplied response schema. Include one day for every trip day, in order, and 5 or 6 unique places per day.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: itinerarySchema,
    },
  });

  return normalizeGeneratedItinerary(response.text, Number(yatra.duration_days));
}

module.exports = { generateItinerary, normalizeGeneratedItinerary };
