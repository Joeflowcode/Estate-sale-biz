import type { Coords, DemoFile, GeoPoint, Sale } from "../types.ts";
import demoFile from "../data/salem-demo.json" with { type: "json" };

const demo = demoFile as DemoFile;

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[.,#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function knownPoints(): GeoPoint[] {
  const pts: GeoPoint[] = [
    {
      label: demo.startSuggestion.address,
      lat: demo.startSuggestion.coords.lat,
      lng: demo.startSuggestion.coords.lng,
    },
  ];
  for (const sale of demo.sales as Sale[]) {
    pts.push({
      label: `${sale.address}, ${sale.city}, ${sale.state} ${sale.zip}`,
      lat: sale.coords.lat,
      lng: sale.coords.lng,
    });
  }
  return pts;
}

function lookupKnown(query: string): GeoPoint | null {
  const n = norm(query);
  if (!n) return null;
  for (const p of knownPoints()) {
    const pn = norm(p.label);
    if (pn === n || pn.startsWith(n) || n.startsWith(pn) || n.includes(pn) || pn.includes(n)) {
      if (n.includes("madras") || pn.includes(n.slice(0, 18)) || n.length > 12) {
        if (pn.includes(n.split(" ").slice(0, 3).join(" ")) || n.includes(pn.split(" ").slice(0, 3).join(" "))) {
          return p;
        }
      }
    }
  }
  const madras = knownPoints()[0];
  if (/1980\s+madras/.test(n) && /97306|salem/.test(n)) return madras;
  for (const p of knownPoints()) {
    const house = p.label.match(/^(\d+)/)?.[1];
    const street = p.label.split(",")[0]?.toLowerCase() ?? "";
    if (house && n.includes(house) && n.includes(street.replace(/,/g, "").split(" ").slice(1, 3).join(" "))) {
      return p;
    }
  }
  return null;
}

interface CensusMatch {
  coordinates?: { x: number; y: number };
  matchedAddress?: string;
}

function fromCensus(data: unknown): GeoPoint | null {
  const rec = data as {
    lat?: number;
    lng?: number;
    label?: string;
    result?: { addressMatches?: CensusMatch[] };
  };
  if (typeof rec.lat === "number" && typeof rec.lng === "number") {
    return { lat: rec.lat, lng: rec.lng, label: rec.label ?? "" };
  }
  const m = rec.result?.addressMatches?.[0];
  if (m?.coordinates) {
    return {
      lat: m.coordinates.y,
      lng: m.coordinates.x,
      label: m.matchedAddress ?? "",
    };
  }
  return null;
}

async function fromPhoton(query: string): Promise<GeoPoint | null> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    features?: { geometry?: { coordinates?: number[] }; properties?: { city?: string; state?: string } }[];
  };
  const f = data.features?.[0];
  const coords = f?.geometry?.coordinates;
  if (!coords || coords.length < 2) return null;
  return { lng: coords[0], lat: coords[1], label: query };
}

export async function geocodeAddress(query: string): Promise<GeoPoint | null> {
  const q = query.trim();
  if (!q) return null;

  const coordPaste = q.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
  if (coordPaste) {
    return { lat: Number(coordPaste[1]), lng: Number(coordPaste[2]), label: q };
  }

  const known = lookupKnown(q);
  if (known) return { ...known, label: q };

  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
    if (res.ok) {
      const point = fromCensus(await res.json());
      if (point) return { ...point, label: point.label || q };
    }
  } catch {
    /* fall through */
  }

  try {
    return await fromPhoton(q);
  } catch {
    return null;
  }
}

export async function reverseGeocode(coords: Coords): Promise<string> {
  try {
    const url = `https://photon.komoot.io/reverse?lon=${coords.lng}&lat=${coords.lat}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("reverse failed");
    const data = (await res.json()) as {
      features?: { properties?: { street?: string; housenumber?: string; city?: string; postcode?: string; state?: string } }[];
    };
    const p = data.features?.[0]?.properties;
    if (!p) throw new Error("empty");
    const street = [p.housenumber, p.street].filter(Boolean).join(" ");
    return [street, p.city, p.state, p.postcode].filter(Boolean).join(", ");
  } catch {
    return `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
  }
}

export function fullAddress(sale: Pick<Sale, "address" | "city" | "state" | "zip">): string {
  return [sale.address, sale.city, sale.state, sale.zip].filter(Boolean).join(", ");
}
