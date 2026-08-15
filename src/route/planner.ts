import type {
  CategoryId,
  Coords,
  GeoPoint,
  RouteRole,
  RouteStop,
  Sale,
  WeekendPlan,
} from "../types.ts";
import { detourMiles, driveMinutes, haversineMiles, median } from "../geo/haversine.ts";
import { fullAddress } from "../geo/geocode.ts";
import { multiStopMapsUrl, stopMapsUrl } from "../geo/mapsLinks.ts";
import { whyLine } from "./why.ts";
import {
  eachDate,
  formatHoursRange,
  formatTime,
  hoursOnDate,
  parseMinutes,
} from "./weekend.ts";

const CITY_MPH = 22;
const DWELL_MIN = 32;
const START_MINUTES = 9 * 60;
const MORNING_CLOSE = 14 * 60;
const TINY_DETOUR_MI = 0.75;
const FLEX_DETOUR_MI = 3.5;
const FLEX_DETOUR_FRAC = 0.45;
const APPEND_MAX_MI = 8;

export interface PlanOptions {
  start: GeoPoint;
  sales: Sale[];
  windowStart: string;
  windowEnd: string;
  categories: CategoryId[];
  halfDay: boolean;
}

function matchesHunt(sale: Sale, categories: CategoryId[]): boolean {
  if (!categories.length) return true;
  return sale.tags.some((t) => categories.includes(t.category));
}

function openOn(sale: Sale, date: string): boolean {
  return Boolean(hoursOnDate(sale.hours, date));
}

function openLaterInWindow(sale: Sale, primary: string, dates: string[]): boolean {
  return dates.some((d) => d > primary && openOn(sale, d));
}

function closeMinutes(sale: Sale, date: string): number {
  const h = hoursOnDate(sale.hours, date);
  return h ? parseMinutes(h.close) : 24 * 60;
}

function isLastCall(sale: Sale, primary: string, dates: string[]): boolean {
  if (sale.lastCall) return true;
  return !openLaterInWindow(sale, primary, dates);
}

function halfDayOutliers(start: Coords, sales: Sale[], date: string): Sale[] {
  if (!sales.length) return [];
  const dists = sales.map((s) => haversineMiles(start, s.coords));
  const med = median(dists);
  const farCut = Math.max(6, 1.35 * med);
  return sales.filter((s) => {
    const early = closeMinutes(s, date) <= 13 * 60;
    const far = haversineMiles(start, s.coords) >= farCut;
    return early && far;
  });
}

function sortAnchors(remaining: Sale[], from: Coords, date: string): Sale {
  return [...remaining].sort((a, b) => {
    const c = closeMinutes(a, date) - closeMinutes(b, date);
    if (c !== 0) return c;
    return haversineMiles(from, a.coords) - haversineMiles(from, b.coords);
  })[0];
}

function routeAnchors(start: Coords, anchors: Sale[], date: string): Sale[] {
  const remaining = [...anchors];
  const route: Sale[] = [];
  let current = start;

  while (remaining.length) {
    const target = sortAnchors(remaining, current, date);
    const targetClose = closeMinutes(target, date);
    const direct = haversineMiles(current, target.coords);
    const threshold = Math.max(1.5, 0.25 * direct);

    const candidates = remaining.filter((s) => {
      if (s.id === target.id) return true;
      const detour = detourMiles(current, s.coords, target.coords);
      if (detour > threshold) return false;
      // Don't squeeze a 5pm last-call in front of a noon/1pm target.
      if (closeMinutes(s, date) > targetClose + 90) return false;
      return true;
    });

    candidates.sort((a, b) => haversineMiles(current, a.coords) - haversineMiles(current, b.coords));
    const next = candidates[0] ?? target;
    route.push(next);
    remaining.splice(
      remaining.findIndex((s) => s.id === next.id),
      1,
    );
    current = next.coords;
  }
  return route;
}

interface Insertion {
  index: number;
  detour: number;
  ok: boolean;
}

function morningCorridor(a: Sale | null, b: Sale | null, date: string, dates: string[]): boolean {
  if (!a || !b) return false;
  const bothLast = isLastCall(a, date, dates) && isLastCall(b, date, dates);
  return bothLast && closeMinutes(a, date) <= MORNING_CLOSE && closeMinutes(b, date) <= MORNING_CLOSE;
}

function arrivalMinutes(
  start: Coords,
  route: Sale[],
  insertIndex: number,
  stop: Coords,
): number {
  let clock = START_MINUTES;
  let current = start;
  for (let j = 0; j < insertIndex; j++) {
    clock += driveMinutes(haversineMiles(current, route[j].coords), CITY_MPH);
    clock += DWELL_MIN;
    current = route[j].coords;
  }
  clock += driveMinutes(haversineMiles(current, stop), CITY_MPH);
  return clock;
}

function findInsertion(
  start: Coords,
  route: Sale[],
  stop: Sale,
  date: string,
  dates: string[],
): Insertion | null {
  const points: Coords[] = [start, ...route.map((s) => s.coords)];
  let best: Insertion | null = null;

  for (let i = 0; i < route.length; i++) {
    const from = points[i];
    const toSale = route[i];
    const to = toSale.coords;
    const detour = detourMiles(from, stop.coords, to);
    const prevSale = i === 0 ? null : route[i - 1];
    const limit = Math.max(FLEX_DETOUR_MI, FLEX_DETOUR_FRAC * haversineMiles(from, to));

    if (morningCorridor(prevSale, toSale, date, dates) && detour > TINY_DETOUR_MI) continue;

    const stopClose = closeMinutes(stop, date);
    const toClose = closeMinutes(toSale, date);
    // Later-close flex should not jump in front of an earlier-close stop unless it is
    // truly on the way (Independence/Lion Heart stay protected; Fairgrounds stays last).
    if (stopClose > toClose + 15 && detour > TINY_DETOUR_MI) continue;
    if (detour > limit) continue;
    if (arrivalMinutes(start, route, i, stop.coords) > stopClose - 15) continue;

    const candidate = { index: i, detour, ok: true };
    if (!best || candidate.detour < best.detour) best = candidate;
  }

  const last = route[route.length - 1];
  if (last) {
    const extra = haversineMiles(last.coords, stop.coords);
    const stopClose = closeMinutes(stop, date);
    const lastClose = closeMinutes(last, date);
    const wrongOrder = stopClose + 15 < lastClose;
    const arrives = arrivalMinutes(start, route, route.length, stop.coords);
    if (!wrongOrder && extra <= APPEND_MAX_MI && arrives <= stopClose - 15) {
      const candidate = { index: route.length, detour: extra, ok: true };
      if (!best || candidate.detour < best.detour) best = candidate;
    }
  }

  return best;
}

function insertFlexible(
  start: Coords,
  anchors: Sale[],
  flex: Sale[],
  date: string,
  dates: string[],
): { route: Sale[]; leftovers: Sale[] } {
  const route = [...anchors];
  const leftovers: Sale[] = [];
  const ordered = [...flex].sort((a, b) => closeMinutes(a, date) - closeMinutes(b, date));

  for (const stop of ordered) {
    const spot = findInsertion(start, route, stop, date, dates);
    if (spot?.ok) {
      route.splice(spot.index, 0, stop);
    } else if (openLaterInWindow(stop, date, dates)) {
      leftovers.push(stop);
    } else {
      const nearestAt = route.reduce(
        (best, s, idx) => {
          const d = haversineMiles(s.coords, stop.coords);
          return d < best.d ? { idx, d } : best;
        },
        { idx: route.length - 1, d: Infinity },
      );
      route.splice(Math.max(0, nearestAt.idx + 1), 0, stop);
    }
  }
  return { route, leftovers };
}

function decorate(
  sales: Sale[],
  start: GeoPoint,
  date: string,
  leftover: boolean,
  skipped: boolean,
): RouteStop[] {
  const n = sales.length;
  return sales.map((sale, i) => {
    const prev = i === 0 ? start : sales[i - 1].coords;
    const miles = haversineMiles(prev, sale.coords);
    const role: RouteRole = i === 0 ? "FIRST" : i === n - 1 ? "LAST" : "NEXT";
    const hours = hoursOnDate(sale.hours, leftover ? sale.hours.find((h) => h.date > date)?.date ?? date : date);
    const closeLabel = hours ? `Closes ${formatTime(hours.close)}` : "Hours unknown";
    return {
      ...sale,
      role: leftover || skipped ? "NEXT" : role,
      stopIndex: i + 1,
      stopCount: n,
      closeLabel,
      hoursLabel: formatHoursRange(sale.hours),
      why: whyLine({ sale, role, date, leftover, skipped }),
      mapsUrl: stopMapsUrl(sale, start.label),
      driveMilesFromPrev: Math.round(miles * 10) / 10,
      driveMinutesFromPrev: driveMinutes(miles, CITY_MPH),
    };
  });
}

function etas(stops: RouteStop[], startMinutes = START_MINUTES): RouteStop[] {
  let clock = startMinutes;
  return stops.map((stop, i) => {
    clock += stop.driveMinutesFromPrev;
    const eta = clock;
    clock += DWELL_MIN;
    if (i === 0 && stop.driveMinutesFromPrev < 5) {
      /* keep */
    }
    return { ...stop, eta: formatTime(
      `${String(Math.floor(eta / 60) % 24).padStart(2, "0")}:${String(eta % 60).padStart(2, "0")}`,
    ) };
  });
}

export function planWeekend(opts: PlanOptions): WeekendPlan {
  const dates = eachDate(opts.windowStart, opts.windowEnd);
  const primary = dates[0] ?? opts.windowStart;
  const notes: string[] = [];

  const hunted = opts.sales.filter((s) => matchesHunt(s, opts.categories));
  const onPrimary = hunted.filter((s) => openOn(s, primary));

  const skippedSales = opts.halfDay ? halfDayOutliers(opts.start, onPrimary, primary) : [];
  const skippedIds = new Set(skippedSales.map((s) => s.id));
  const active = onPrimary.filter((s) => !skippedIds.has(s.id));

  if (opts.halfDay && skippedSales.length) {
    notes.push("Half-day mode dropped far early-close outliers so the local cluster stays drivable.");
  }

  const anchors = active.filter((s) => isLastCall(s, primary, dates));
  const flex = active.filter((s) => !isLastCall(s, primary, dates));
  const routedAnchors = routeAnchors(opts.start, anchors, primary);
  const { route, leftovers } = insertFlexible(opts.start, routedAnchors, flex, primary, dates);

  const stops = etas(decorate(route, opts.start, primary, false, false));
  const leftoverStops = decorate(leftovers, opts.start, primary, true, false).map((s, i) => ({
    ...s,
    role: "NEXT" as const,
    stopIndex: i + 1,
    stopCount: leftovers.length,
  }));
  const skippedStops = decorate(skippedSales, opts.start, primary, false, true);

  if (leftoverStops.length) {
    notes.push("Sunday leftovers are open later in the window and would break Saturday's earliest-close sweep.");
  }
  if (!stops.length) {
    notes.push("No matching sales in this window. Loosen categories, paste a list, or load the Salem demo.");
  }

  return {
    primaryDate: primary,
    start: opts.start,
    stops,
    leftovers: leftoverStops,
    skipped: skippedStops,
    multiStopMapsUrl: multiStopMapsUrl(opts.start.label, route),
    notes,
  };
}

export function needsGeocode(sale: Sale): boolean {
  return sale.coords.lat === 0 && sale.coords.lng === 0 && Boolean(fullAddress(sale));
}
