export const IMG = {
  vrindavan: "https://images.unsplash.com/photo-1561359313-0639aad49ca6?w=800&h=600&fit=crop&auto=format",
  mayapur: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?w=800&h=600&fit=crop&auto=format",
  puri: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&h=600&fit=crop&auto=format",
  naimisharanya: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800&h=600&fit=crop&auto=format",
};

export type Yatra = { id: number; name: string; dates: string; status: string; img: string; people: number };

export const yatras: Yatra[] = [
  { id: 1, name: "Vrindavan Yatra", dates: "12 – 18 Feb 2026", status: "Planning", img: IMG.vrindavan, people: 42 },
  { id: 2, name: "Mayapur Yatra", dates: "5 – 9 Mar 2026", status: "Upcoming", img: IMG.mayapur, people: 28 },
  { id: 3, name: "Puri Yatra", dates: "14 – 20 Apr 2026", status: "Upcoming", img: IMG.puri, people: 35 },
  { id: 4, name: "Naimisharanya", dates: "21 – 25 Jun 2025", status: "Past", img: IMG.naimisharanya, people: 51 },
];

export const people = [
  { n: "Radhika Devi", r: "Co-Leader", s: "Paid", amt: 0 },
  { n: "Govind Das", r: "Yatri", s: "Due", amt: 4500 },
  { n: "Sushila Sharma", r: "Yatri", s: "Partial", amt: 2000 },
  { n: "Mohan Lal", r: "Sevak", s: "Paid", amt: 0 },
  { n: "Lalita Gupta", r: "Yatri", s: "Pending", amt: 9000 },
];

export const costs = [
  { k: "Accommodation", est: 84000, act: 81500 },
  { k: "Travel (AC bus)", est: 62000, act: 62000 },
  { k: "Prasadam & food", est: 38000, act: 31200 },
  { k: "Darshan & puja", est: 12000, act: 9800 },
];

export const agenda = [
  { t: "04:30", h: "Mangala Aarti", p: "Banke Bihari Mandir", done: true },
  { t: "07:00", h: "Breakfast prasadam", p: "Dharamshala hall", done: true },
  { t: "09:30", h: "Govardhan parikrama", p: "Bus 2 departs from gate", done: false },
  { t: "13:00", h: "Lunch & rest", p: "Radha Kund guesthouse", done: false },
  { t: "17:30", h: "Sandhya Aarti & kirtan", p: "Prem Mandir", done: false },
];

export const itinerary = [
  { d: "Day 1 · 12 Feb", t: "Arrival, check-in, evening aarti" },
  { d: "Day 2 · 13 Feb", t: "Banke Bihari & Prem Mandir" },
  { d: "Day 3 · 14 Feb", t: "Govardhan parikrama" },
  { d: "Day 4 · 15 Feb", t: "Barsana & Nandgaon" },
];

export const services = [
  { k: "Stay", d: "Ashrams, hotels, dharamshalas" },
  { k: "Travel", d: "Buses, trains, flights, transport" },
  { k: "Food / Prasadam", d: "Caterers, prasadam options" },
  { k: "Seva", d: "Seva opportunities at destinations" },
  { k: "Yatra Kit", d: "Kits, clothing, accessories" },
];

export const notifications = [
  { id: 1, t: "3 new registrations", s: "Vrindavan Yatra · 9:12 AM", tone: "success" as const },
  { id: 2, t: "Room allocation needs your approval", s: "Vrindavan Yatra · Yesterday", tone: "primary" as const },
  { id: 3, t: "Payment received from Sushila Sharma", s: "₹6,500 via UPI · Yesterday", tone: "info" as const },
  { id: 4, t: "Mayapur Yatra bus booking confirmed", s: "Mayapur Yatra · 2 days ago", tone: "success" as const },
];

export const family = [
  { n: "Govind Das", r: "Self", a: "42" },
  { n: "Sushila Devi", r: "Spouse", a: "39" },
  { n: "Arjun", r: "Son", a: "12" },
];

export const documents = [
  { n: "Aadhaar card", s: "Verified", sub: "Govind Das" },
  { n: "Train ticket · NDLS → Mathura", s: "Ready", sub: "11 Feb, 06:15" },
  { n: "Medical & diet form", s: "Pending", sub: "Needed before 5 Feb" },
];
