const DAY_MS = 86_400_000;

/** Whole nights between two ISO dates (YYYY-MM-DD). Never negative. */
export const nightsBetween = (checkIn: string, checkOut: string): number => {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / DAY_MS));
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jan 7–16" or "Jan 30–Feb 2" */
export const formatStayRange = (checkIn: string, checkOut: string): string => {
  const [, m1, d1] = checkIn.split("-").map(Number);
  const [, m2, d2] = checkOut.split("-").map(Number);
  if (!m1 || !d1 || !m2 || !d2) return "";
  const a = `${MONTHS[m1 - 1]} ${d1}`;
  return m1 === m2 ? `${a}–${d2}` : `${a}–${MONTHS[m2 - 1]} ${d2}`;
};

const DAYS_IN_WEEK = 7;
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Days of a month as ISO dates, padded with nulls so the first day sits under its weekday. month is 0-based. */
export const monthGrid = (year: number, month: number, weekStartsOn: number): (string | null)[] => {
  const first = new Date(Date.UTC(year, month, 1));
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(new Date(Date.UTC(year, month, i + 1))))];
};

export const addDays = (isoDate: string, days: number): string => iso(new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS));
