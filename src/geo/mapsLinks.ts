import type { Coords } from "../types.ts";
import { fullAddress } from "./geocode.ts";
import type { Sale } from "../types.ts";

export function mapsDirUrl(destination: string, origin?: string): string {
  const params = new URLSearchParams({
    api: "1",
    destination,
    travelmode: "driving",
  });
  if (origin) params.set("origin", origin);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function stopMapsUrl(sale: Sale, origin?: string): string {
  return mapsDirUrl(fullAddress(sale), origin);
}

export function multiStopMapsUrl(origin: string, stops: Sale[]): string {
  if (!stops.length) return mapsDirUrl(origin);
  const dest = fullAddress(stops[stops.length - 1]);
  const waypoints = stops.slice(0, -1).map((s) => fullAddress(s));
  const params = new URLSearchParams({
    api: "1",
    origin,
    destination: dest,
    travelmode: "driving",
  });
  if (waypoints.length) params.set("waypoints", waypoints.join("|"));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function appleMapsUrl(destination: string): string {
  return `https://maps.apple.com/?daddr=${encodeURIComponent(destination)}`;
}

export function osmUrl(from: Coords, to: Coords): string {
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${from.lat}%2C${from.lng}%3B${to.lat}%2C${to.lng}`;
}
