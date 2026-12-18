/** Dates are stored as ISO days ("2026-12-05") and formatted here, so every screen shows them the same way. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86_400_000;

const toUtc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** "05 Dec 2026" */
export function formatDate(iso?: string) {
  if (!iso) return "–";
  const [year, month, day] = iso.split("-");
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

/** "5 Dec" */
export function formatDayMonth(iso: string) {
  const [, month, day] = iso.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]}`;
}

export function addDays(iso: string, days: number) {
  return new Date(toUtc(iso) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string) {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** "1 vendor", "3 vendors" */
export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

/** "Overdue 2 days", "Due today", "In 5 days" */
export function dueLabel(due: string, today: string) {
  const n = daysBetween(today, due);
  if (n < 0) return `Overdue ${plural(-n, "day")}`;
  return n === 0 ? "Due today" : `In ${plural(n, "day")}`;
}

/** "₹5,00,000", grouped the Indian way */
export function formatInr(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
