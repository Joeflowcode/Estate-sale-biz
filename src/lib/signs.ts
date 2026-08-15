export interface SignSale {
  name: string;
  address: string;
  hoursText: string;
  lastDay: boolean;
  notes: string;
}

export interface SignsHint {
  city?: string;
  zip?: string;
  windowStart?: string;
  windowEnd?: string;
}

const STREETISH = /\d{1,6}\s+\S/;

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asBool(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return /^(true|yes|1)$/i.test(value.trim());
  return false;
}

export function normalizeSignSale(raw: unknown): SignSale | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const address = asString(row.address);
  if (!STREETISH.test(address)) return null;

  const hoursText =
    asString(row.hoursText) ||
    asString(row.hours) ||
    asString(row.when);
  const notes = asString(row.notes) || asString(row.description);
  const lastDay =
    asBool(row.lastDay) || /last\s*day/i.test(`${hoursText} ${notes}`);

  return {
    name: asString(row.name) || "Garage sale",
    address,
    hoursText: hoursText || "Sat 9am-3pm",
    lastDay,
    notes,
  };
}

export function normalizeSignSales(raw: unknown): SignSale[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as { sales?: unknown }).sales)
      ? ((raw as { sales: unknown[] }).sales)
      : [];

  const seen = new Set<string>();
  const sales: SignSale[] = [];
  for (const item of list) {
    const sale = normalizeSignSale(item);
    if (!sale) continue;
    const key = sale.address.toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) continue;
    seen.add(key);
    sales.push(sale);
  }
  return sales;
}

export function parseSignsModelText(text: string): SignSale[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const unfenced = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = unfenced.indexOf("{") >= 0 ? unfenced.indexOf("{") : unfenced.indexOf("[");
  const endBrace = unfenced.lastIndexOf("}");
  const endBracket = unfenced.lastIndexOf("]");
  const end = Math.max(endBrace, endBracket);
  if (start < 0 || end <= start) return [];

  try {
    return normalizeSignSales(JSON.parse(unfenced.slice(start, end + 1)));
  } catch {
    return [];
  }
}

export function formatSignSales(sales: SignSale[]): string {
  return sales
    .map((sale) => {
      const hours = sale.hoursText.trim() || "Sat 9am-3pm";
      const last = sale.lastDay && !/last\s*day/i.test(hours) ? " LAST DAY" : "";
      const notes = sale.notes.trim();
      return [
        sale.name.trim() || "Garage sale",
        sale.address.trim(),
        `${hours}${last}`,
        notes,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}

export function signsPrompt(hint: SignsHint = {}): string {
  const city = hint.city?.trim() || "unknown city";
  const zip = hint.zip?.trim() || "unknown ZIP";
  const start = hint.windowStart?.trim() || "this Saturday";
  const end = hint.windowEnd?.trim() || "this Sunday";

  return [
    "You are reading a photo of garage-sale, yard-sale, moving-sale, or estate-sale signs on a pole, fence, or stake.",
    "Extract EVERY distinct sale on the signs.",
    "Ignore arrows, 'this way', mileage, and decorative words that are not a sale.",
    `The photographer is near ${city} ${zip}. Hunt window: ${start} to ${end}.`,
    "If a sign only has a street, keep that street. Do not invent a house number or street name that is not visible.",
    "Skip a sign if it has no street number.",
    "Return JSON only, shaped like:",
    '{"sales":[{"name":"Garage sale","address":"123 Main St","hoursText":"Sat 8am-2pm","lastDay":false,"notes":""}]}',
    "hoursText should look like 'Sat 9am-3pm', 'Sat/Sun 8am-4pm', or 'Fri-Sat 8-2'.",
    "If nothing readable, return {\"sales\":[]}.",
  ].join(" ");
}
