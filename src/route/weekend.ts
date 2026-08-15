/** Weekend / clock helpers (local calendar dates as YYYY-MM-DD). */

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function thisWeekend(from = new Date()): { start: string; end: string } {
  const d = new Date(from);
  const day = d.getDay();
  const toSat = day === 6 ? 0 : day === 0 ? -1 : 6 - day;
  const sat = new Date(d);
  sat.setDate(d.getDate() + toSat);
  const sun = new Date(sat);
  sun.setDate(sat.getDate() + 1);
  return { start: toIsoDate(sat), end: toIsoDate(sun) };
}

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return toIsoDate(dt);
}

export function eachDate(start: string, end: string): string[] {
  const out: string[] = [];
  let cur = start;
  while (cur <= end) {
    out.push(cur);
    cur = addDays(cur, 1);
    if (out.length > 14) break;
  }
  return out;
}

export function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime(hhmm: string): string {
  const [hRaw, m] = hhmm.split(":").map(Number);
  const suf = hRaw >= 12 ? "pm" : "am";
  const h = hRaw % 12 || 12;
  if (hRaw === 12 && m === 0) return "noon";
  return m ? `${h}:${String(m).padStart(2, "0")}${suf}` : `${h}${suf}`;
}

export function formatClock(minutes: number): string {
  const wrapped = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return formatTime(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
}

export function weekdayShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(y, m - 1, d).getDay()];
}

export function hoursOnDate(
  hours: { date: string; open: string; close: string }[],
  date: string,
) {
  return hours.find((h) => h.date === date) ?? null;
}

export function formatHoursRange(
  hours: { date: string; open: string; close: string }[],
): string {
  return hours
    .map((h) => `${weekdayShort(h.date)} ${formatTime(h.open)}–${formatTime(h.close)}`)
    .join(" · ");
}
