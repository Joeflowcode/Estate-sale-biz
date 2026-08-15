import demoFile from "./salem-demo.json" with { type: "json" };
import { asDemoSales, fetchLicensedFeed } from "./feedStub.ts";
import { parsePastedList } from "./parsePaste.ts";
import { geocodeAddress } from "../geo/geocode.ts";
import { needsGeocode } from "../route/planner.ts";
import type { DataSource, DemoFile, Sale } from "../types.ts";

const demo = demoFile as DemoFile;

export function demoBundle(): DemoFile {
  return demo;
}

export async function loadSales(opts: {
  source: DataSource;
  pasteText: string;
  city: string;
  zip: string;
  windowStart: string;
  windowEnd: string;
}): Promise<{ sales: Sale[]; warnings: string[]; sourceNote: string }> {
  if (opts.source === "feed") {
    const feed = await fetchLicensedFeed({
      city: opts.city,
      zip: opts.zip,
      windowStart: opts.windowStart,
      windowEnd: opts.windowEnd,
    });
    return {
      sales: feed.sales,
      warnings: feed.error ? [feed.error] : [],
      sourceNote: "Licensed feed stub.",
    };
  }

  if (opts.source === "paste") {
    const parsed = parsePastedList(opts.pasteText, opts.windowStart);
    const sales: Sale[] = [];
    const warnings = parsed.warnings.map((w) => `${w.line}: ${w.reason}`);
    for (const sale of parsed.sales) {
      if (needsGeocode(sale)) {
        const point = await geocodeAddress(
          [sale.address, sale.city, sale.state, sale.zip].filter(Boolean).join(", "),
        );
        if (!point) {
          warnings.push(
            `${sale.name}: address could not be geocoded — kept off the map, not invented.`,
          );
          continue;
        }
        sales.push({ ...sale, coords: { lat: point.lat, lng: point.lng } });
      } else {
        sales.push(sale);
      }
    }
    return {
      sales,
      warnings,
      sourceNote: "User-pasted list. Addresses were not invented.",
    };
  }

  return {
    sales: asDemoSales(demo),
    warnings: [],
    sourceNote: demo.sourceNote,
  };
}
