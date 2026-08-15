import type { DemoFile, Sale } from "../types.ts";

/**
 * Licensed listing feed stub.
 *
 * Plug in a paid / licensed estatesales.net (or similar) API here.
 * This app never scrapes estatesales.net, Facebook Marketplace, or Craigslist.
 */
export async function fetchLicensedFeed(_opts: {
  city?: string;
  zip?: string;
  windowStart: string;
  windowEnd: string;
}): Promise<{ sales: Sale[]; error: string }> {
  void _opts;
  return {
    sales: [],
    error:
      "Licensed listing feed is not configured. Use bundled demo data or paste a list you already have. Live sites are not scraped.",
  };
}

export function feedStubMessage(): string {
  return "Feed stub only — no scraper, no unofficial API. A licensed data contract would land here.";
}

export function asDemoSales(file: DemoFile): Sale[] {
  return file.sales.map((s) => ({ ...s, source: "demo" }));
}
