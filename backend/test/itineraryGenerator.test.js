const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeGeneratedItinerary } = require('../src/services/itineraryGenerator');

function day(dayNumber, area = `Area ${dayNumber}`) {
  return {
    dayNumber,
    title: `Day ${dayNumber}`,
    area,
    distance: 'Local',
    daySummary: `Visit nearby places in ${area}.`,
    stops: Array.from({ length: 5 }, (_, index) => ({
      time: index < 2 ? 'Morning' : index < 4 ? 'Afternoon' : 'Evening',
      title: `Place ${dayNumber}-${index + 1}`,
      area,
      category: 'Darshan',
      icon: '🛕',
      duration: '1 hour',
      notes: '',
      locationName: `Place ${dayNumber}-${index + 1}, ${area}`,
    })),
  };
}

test('normalizes generated days into itinerary order while retaining each day area', () => {
  const result = normalizeGeneratedItinerary(JSON.stringify({
    overallSummary: 'A short trip.',
    itineraryDays: [day(2), day(1)],
  }), 2);

  assert.deepEqual(result.itineraryDays.map((item) => item.dayNumber), [1, 2]);
  assert.equal(result.itineraryDays[0].area, 'Area 1');
});

test('rejects generated itineraries with a missing day', () => {
  assert.throws(
    () => normalizeGeneratedItinerary(JSON.stringify({
      overallSummary: 'Incomplete.',
      itineraryDays: [day(1)],
    }), 2),
    /expected exactly 2 itinerary days/
  );
});

test('rejects a day without a locality focus or fewer than five places', () => {
  const missingArea = day(1);
  missingArea.area = '';
  assert.throws(
    () => normalizeGeneratedItinerary(JSON.stringify({
      overallSummary: 'Incomplete.',
      itineraryDays: [missingArea],
    }), 1),
    /day 1 is incomplete/
  );

  const noStops = day(1);
  noStops.stops = noStops.stops.slice(0, 4);
  assert.throws(
    () => normalizeGeneratedItinerary(JSON.stringify({
      overallSummary: 'Incomplete.',
      itineraryDays: [noStops],
    }), 1),
    /day 1 is incomplete/
  );
});

test('rejects places assigned to a different area than their day', () => {
  const mismatchedArea = day(1);
  mismatchedArea.stops[0].area = 'A distant town';
  assert.throws(
    () => normalizeGeneratedItinerary(JSON.stringify({
      overallSummary: 'A trip.',
      itineraryDays: [mismatchedArea],
    }), 1),
    /day 1 contains an incomplete place/
  );
});

test('rejects duplicate places and more than six places in a day', () => {
  const duplicates = day(1);
  duplicates.stops[1].title = duplicates.stops[0].title;
  assert.throws(
    () => normalizeGeneratedItinerary(JSON.stringify({
      overallSummary: 'A trip.',
      itineraryDays: [duplicates],
    }), 1),
    /duplicate places/
  );

  const tooMany = day(1);
  tooMany.stops.push({ ...tooMany.stops[0], title: 'Place 1-6' });
  tooMany.stops.push({ ...tooMany.stops[0], title: 'Place 1-7' });
  assert.throws(
    () => normalizeGeneratedItinerary(JSON.stringify({
      overallSummary: 'A trip.',
      itineraryDays: [tooMany],
    }), 1),
    /day 1 is incomplete/
  );
});

test('accepts six unique places for a day', () => {
  const sixPlaces = day(1);
  sixPlaces.stops.push({
    ...sixPlaces.stops[0],
    title: 'Place 1-6',
    locationName: 'Place 1-6, Area 1',
  });
  const result = normalizeGeneratedItinerary(JSON.stringify({
    overallSummary: 'A trip.',
    itineraryDays: [sixPlaces],
  }), 1);

  assert.equal(result.itineraryDays[0].stops.length, 6);
});
