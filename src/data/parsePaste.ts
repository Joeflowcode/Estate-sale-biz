import type { CategoryId, Sale, SaleHours, SaleKind, SaleTag } from "../types.ts";
import { addDays } from "../route/weekend.ts";

const CATEGORY_ALIASES: Record<string, CategoryId> = {
  electronics: "electronics",
  electronic: "electronics",
  tvs: "electronics",
  tv: "electronics",
  stereo: "electronics",
  vintage: "vintage-clothes",
  "vintage clothes": "vintage-clothes",
  clothes: "vintage-clothes",
  antiques: "vintage-clothes",
  antique: "vintage-clothes",
  apparel: "vintage-clothes",
  games: "games-consoles",
  consoles: "games-consoles",
  "games/consoles": "games-consoles",
  nintendo: "games-consoles",
  playstation: "games-consoles",
  crts: "crts",
  crt: "crts",
  tubes: "crts",
  tools: "tools",
  hardware: "tools",
  furniture: "furniture",
  jewelry: "jewelry",
  jewellery: "jewelry",
  records: "records",
  vinyl: "records",
  cameras: "cameras",
  camera: "cameras",
  toys: "toys",
  hobby: "toys",
};

export interface ParseWarning {
  line: string;
  reason: string;
}

export interface ParseResult {
  sales: Sale[];
  warnings: ParseWarning[];
}

function padTime(raw: string): string | null {
  const t = raw.trim().toLowerCase().replace(/\s+/g, "");
  if (t === "noon" || t === "12" || t === "12pm") return "12:00";
  if (t === "midnight") return "00:00";
  const ampm = t.match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/);
  if (!ampm) return null;
  let h = Number(ampm[1]);
  const m = ampm[2] ? Number(ampm[2]) : 0;
  const suf = ampm[3];
  if (suf === "pm" && h < 12) h += 12;
  if (suf === "am" && h === 12) h = 0;
  if (!suf && h >= 1 && h <= 7) h += 12;
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function saturdayOf(windowStart: string): string {
  const [y, m, d] = windowStart.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const w = dt.getDay();
  const delta = w === 6 ? 0 : w === 0 ? -1 : 6 - w;
  dt.setDate(dt.getDate() + delta);
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

function parseHours(spec: string, windowStart: string): SaleHours[] {
  const sat = saturdayOf(windowStart);
  const sun = addDays(sat, 1);
  const hours: SaleHours[] = [];
  const chunks = spec.split(/[;,]+/).map((s) => s.trim()).filter(Boolean);
  const pieces = chunks.length ? chunks : [spec];

  for (const piece of pieces) {
    const both = piece.match(
      /sat(?:urday)?\s*\/\s*sun(?:day)?\s+(\S+)\s*[-–to]+\s*(\S+)/i,
    );
    if (both) {
      const open = padTime(both[1]);
      const close = padTime(both[2]);
      if (open && close) {
        hours.push({ date: sat, open, close }, { date: sun, open, close });
      }
      continue;
    }
    const dayRe =
      /(sat(?:urday)?|sun(?:day)?)\s+(\S+)\s*[-–to]+\s*(\S+)/gi;
    let m: RegExpExecArray | null;
    while ((m = dayRe.exec(piece))) {
      const date = m[1].toLowerCase().startsWith("sun") ? sun : sat;
      const open = padTime(m[2]);
      const close = padTime(m[3]);
      if (open && close) hours.push({ date, open, close });
    }
  }
  return hours;
}

function parseTags(raw: string): { tags: SaleTag[]; extras: string[] } {
  const tags: SaleTag[] = [];
  const extras: string[] = [];
  const seen = new Set<CategoryId>();
  for (const part of raw.split(/[,/&]+/)) {
    const key = part.trim().toLowerCase();
    if (!key || key === "last") continue;
    const cat = CATEGORY_ALIASES[key];
    if (cat && !seen.has(cat)) {
      seen.add(cat);
      tags.push({ category: cat, inferred: false });
    } else if (key) {
      extras.push(part.trim());
    }
  }
  return { tags, extras };
}

function looksLikeAddress(s: string): boolean {
  return /\d/.test(s) && /(st|ave|rd|dr|ct|ln|blvd|way|hwy|pike|pl|ter|cir)\b/i.test(s);
}

function parseAddress(raw: string): {
  address: string;
  city: string;
  state: string;
  zip: string;
} | null {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  if (!looksLikeAddress(cleaned)) return null;
  const m = cleaned.match(
    /^(.*?),\s*([^,]+),\s*([A-Za-z]{2})\s+(\d{5})(?:-\d{4})?$/,
  );
  if (m) {
    return { address: m[1].trim(), city: m[2].trim(), state: m[3].toUpperCase(), zip: m[4] };
  }
  const zipOnly = cleaned.match(/^(.*?),\s*([^,]+)\s+([A-Za-z]{2})\s+(\d{5})(?:-\d{4})?$/);
  if (zipOnly) {
    return {
      address: zipOnly[1].trim(),
      city: zipOnly[2].trim(),
      state: zipOnly[3].toUpperCase(),
      zip: zipOnly[4],
    };
  }
  const stateZip = cleaned.match(/^(.*?),\s*([A-Za-z]{2})\s+(\d{5})(?:-\d{4})?$/);
  if (stateZip) {
    return {
      address: stateZip[1].trim(),
      city: "",
      state: stateZip[2].toUpperCase(),
      zip: stateZip[3],
    };
  }
  return {
    address: cleaned,
    city: "",
    state: "",
    zip: (cleaned.match(/\b(\d{5})\b/) ?? [])[1] ?? "",
  };
}

function inferKind(name: string, extras: string[]): SaleKind {
  const blob = `${name} ${extras.join(" ")}`.toLowerCase();
  if (/\bflea\b/.test(blob)) return "flea";
  if (/\bgarage\b/.test(blob)) return "garage";
  if (/\bmoving\b/.test(blob)) return "moving";
  return "estate";
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sale";
}

/**
 * Parse a picker-pasted list. Addresses are required — nameless/address-less
 * rows are dropped, never invented.
 *
 * Accepted shapes:
 *   Name | 123 Main St, City, ST 00000 | Sat 9-3 Sun 9-2 | jewelry, tools
 *   or blank-line blocks with the same fields on separate lines.
 */
export function parsePastedList(text: string, windowStart: string): ParseResult {
  const warnings: ParseWarning[] = [];
  const sales: Sale[] = [];
  const raw = text.replace(/\r\n/g, "\n").trim();
  if (!raw) return { sales, warnings };

  const blocks = raw.includes("|")
    ? raw.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    : raw.split(/\n\s*\n/);

  let i = 0;
  for (const block of blocks) {
    i += 1;
    const parts = block.includes("|")
      ? block.split("|").map((p) => p.trim())
      : block.split("\n").map((p) => p.trim()).filter(Boolean);

    const name = parts[0]?.replace(/^LAST\s+/i, "").trim();
    const addrRaw = parts[1] ?? "";
    const hoursRaw = parts[2] ?? "";
    const tagsRaw = parts.slice(3).join(", ");

    if (!name) {
      warnings.push({ line: block.slice(0, 80), reason: "Missing sale name." });
      continue;
    }
    const parsedAddr = parseAddress(addrRaw);
    if (!parsedAddr) {
      warnings.push({
        line: name,
        reason: "No street address — skipped (addresses are never invented).",
      });
      continue;
    }

    const hours = parseHours(hoursRaw, windowStart);
    if (!hours.length) {
      warnings.push({
        line: name,
        reason: "Could not parse hours; add e.g. Sat 9-3 Sun 9-2.",
      });
      continue;
    }

    const { tags, extras } = parseTags(`${tagsRaw} ${hoursRaw} ${name}`);
    const lastCall =
      /\blast\b/i.test(block) || hours.every((h) => h.date === hours[0]?.date);

    sales.push({
      id: `paste-${slug(name)}-${i}`,
      name,
      address: parsedAddr.address,
      city: parsedAddr.city,
      state: parsedAddr.state,
      zip: parsedAddr.zip,
      coords: { lat: 0, lng: 0 },
      hours,
      tags,
      extras,
      kind: inferKind(name, extras),
      lastCall,
      source: "paste",
    });
  }

  return { sales, warnings };
}
