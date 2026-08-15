import type { RouteStop, Sale } from "../types.ts";
import { categoryLabel } from "../categories.ts";
import { formatTime, hoursOnDate } from "./weekend.ts";

function tagPhrase(sale: Sale): string {
  const bits = sale.tags.map((t) => {
    const label = categoryLabel(t.category).toLowerCase();
    return t.inferred ? `${label} (inferred)` : label;
  });
  if (sale.extras?.length) bits.push(...sale.extras.map((e) => e.toLowerCase()));
  if (!bits.length) return "";
  if (bits.length === 1) return bits[0];
  return `${bits.slice(0, -1).join(", ")} and ${bits[bits.length - 1]}`;
}

export function whyLine(opts: {
  sale: Sale;
  role: RouteStop["role"];
  date: string;
  leftover: boolean;
  skipped: boolean;
}): string {
  const { sale, role, date, leftover, skipped } = opts;
  const hours = hoursOnDate(sale.hours, date);
  const close = hours ? formatTime(hours.close) : "";
  const tags = tagPhrase(sale);

  if (skipped) {
    return `Far early-close outlier — half-day mode drops this so the local cluster isn't a hostage to a long first drive.`;
  }
  if (leftover) {
    const hunt = tags ? ` ${tags.charAt(0).toUpperCase()}${tags.slice(1)}.` : "";
    return `Open Sunday and off the Saturday sweep — save the detour for leftovers.${hunt}`;
  }
  if (role === "FIRST" && sale.lastCall) {
    return `Closes ${close} last call — hit it first so the rest of the loop isn't racing the clock.${tags ? ` Likely ${tags}.` : ""}`;
  }
  if (role === "LAST") {
    return `Latest close (${close}) on this sweep — finish here.${tags ? ` Look for ${tags}.` : ""}`;
  }
  if (sale.lastCall) {
    return `Last day, closes ${close}. On the driving order, not a side quest.${tags ? ` ${tags.charAt(0).toUpperCase()}${tags.slice(1)}.` : ""}`;
  }
  return `On the way; closes ${close}.${tags ? ` Likely ${tags}.` : ""}`;
}
