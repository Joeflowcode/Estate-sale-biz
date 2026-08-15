import type { Coords } from "../types.ts";

const EARTH_MI = 3958.8;

export function haversineMiles(a: Coords, b: Coords): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_MI * Math.asin(Math.min(1, Math.sqrt(s)));
}

export function driveMinutes(miles: number, mph = 22): number {
  return Math.max(1, Math.round((miles / mph) * 60));
}

export function detourMiles(from: Coords, via: Coords, to: Coords): number {
  return haversineMiles(from, via) + haversineMiles(via, to) - haversineMiles(from, to);
}

export function median(values: number[]): number {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
