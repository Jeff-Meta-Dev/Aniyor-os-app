import { IMG } from "./yatras";

export type Kshetra = {
  id: string;
  name: string;
  tag: string;
  sub: string;
  ideal: string;
  recommended: number;
  perfectLabel: string;
  note: string;
  noteIcon: "sun" | "water";
  img: string;
};

export const kshetras: Kshetra[] = [
  { id: "vrindavan", name: "Vrindavan Dham", tag: "Braj 84 Kos", sub: "Govardhan, Banke Bihari & Yamuna ghats", ideal: "3–7 Days ideal", recommended: 4, perfectLabel: "Full Parikrama", note: "Kartik Masa ongoing", noteIcon: "sun", img: IMG.vrindavan },
  { id: "mayapur", name: "Mayapur", tag: "Navadvipa Mandal", sub: "Vedic Planetarium & Ganga snana", ideal: "4–6 Days ideal", recommended: 5, perfectLabel: "Navadvipa Parikrama", note: "Ganga Snana", noteIcon: "water", img: IMG.mayapur },
  { id: "puri", name: "Jagannath Puri", tag: "Char Dham", sub: "Jagannath Mandir, Gundicha & sea snana", ideal: "3–5 Days ideal", recommended: 4, perfectLabel: "Dham darshan", note: "Mahaprasad daily", noteIcon: "sun", img: IMG.puri },
  { id: "naimisharanya", name: "Naimisharanya", tag: "84 Kosi Parikrama", sub: "Chakra Tirtha & Vyasa Gaddi", ideal: "2–3 Days ideal", recommended: 3, perfectLabel: "Tirtha circuit", note: "Silent japa groves", noteIcon: "water", img: IMG.naimisharanya },
];

export const dayOptions = [1, 2, 3, 4, 5, 6, 7];

export type GroupSize = { id: string; range: string; transport: string; approx: number; badge?: string };

export const groups: GroupSize[] = [
  { id: "small", range: "15–25 Yatris", transport: "Mini AC Coach", approx: 20 },
  { id: "mid", range: "30–50 Yatris", transport: "1 Luxury Volvo", approx: 45, badge: "Sweet Spot" },
  { id: "large", range: "55–100 Yatris", transport: "2 Luxury Volvos", approx: 80 },
];

export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Hindu month / season name shown beside each Gregorian month (indexed by JS month 0-11).
const SEASON = ["Pausha", "Magha", "Phalguna", "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Sharad", "Kartik Masa", "Margashirsha"];
export const AUSPICIOUS_MONTH = 10; // Kartik

export type MonthOpt = { key: string; year: number; month: number; label: string; season: string; auspicious: boolean };

export function upcomingMonths(count = 3, from = new Date()): MonthOpt[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth() + i, 1);
    const month = d.getMonth();
    return { key: `${d.getFullYear()}-${month}`, year: d.getFullYear(), month, label: `${MONTH_SHORT[month]} '${String(d.getFullYear()).slice(2)}`, season: SEASON[month], auspicious: month === AUSPICIOUS_MONTH };
  });
}

export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

export function defaultStartDay(m: MonthOpt, today = new Date()) {
  const dim = daysInMonth(m.year, m.month);
  if (m.year === today.getFullYear() && m.month === today.getMonth()) return Math.min(today.getDate() + 7, dim);
  return Math.min(14, dim);
}

const TITHIS = ["Pratipada", "Dvitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dvadashi", "Trayodashi", "Chaturdashi", "Purnima"];

// Approximate placeholder tithi (15-day cycle anchored on Kartik Shukla Ekadashi, 20 Nov 2026).
// Replace with a real panchang lookup before release.
export function tithiOf(year: number, month: number, day: number) {
  const diff = Math.round((Date.UTC(year, month, day) - Date.UTC(2026, 10, 20)) / 86400000);
  return TITHIS[(((10 + diff) % 15) + 15) % 15];
}

export const isAuspiciousTithi = (t: string) => t === "Ekadashi" || t === "Purnima";

export function rangeLabel(m: MonthOpt, start: number, days: number) {
  const end = new Date(m.year, m.month, start + days - 1);
  const mo = MONTH_SHORT[m.month];
  if (days === 1) return `${start} ${mo}`;
  return end.getMonth() === m.month ? `${start}–${end.getDate()} ${mo}` : `${start} ${mo} – ${end.getDate()} ${MONTH_SHORT[end.getMonth()]}`;
}