import { describe, it } from "node:test";
import assert from "node:assert/strict";
import demoFile from "../data/salem-demo.json" with { type: "json" };
import { planWeekend } from "./planner.ts";
import type { DemoFile } from "../types.ts";

const demo = demoFile as DemoFile;
const start = {
  label: demo.startSuggestion.address,
  ...demo.startSuggestion.coords,
};

const names = (plan: ReturnType<typeof planWeekend>) => plan.stops.map((s) => s.name);

describe("Salem picker route from Madras", () => {
  it("orders Saturday first → last with earliest-close + on-the-way", () => {
    const plan = planWeekend({
      start,
      sales: demo.sales,
      windowStart: "2026-08-15",
      windowEnd: "2026-08-16",
      categories: ["electronics", "vintage-clothes"],
      halfDay: false,
    });
    assert.deepEqual(names(plan), [
      "Independence Pickin",
      "Lion Heart",
      "All Things South",
      "J House South",
      "M&E",
      "J House East",
      "Fairgrounds flea",
    ]);
    assert.equal(plan.stops[0].role, "FIRST");
    assert.equal(plan.stops.at(-1)?.role, "LAST");
    assert.equal(plan.leftovers.length, 0);
  });

  it("parks All Things West as a Sunday leftover when jewelry is in the hunt", () => {
    const plan = planWeekend({
      start,
      sales: demo.sales,
      windowStart: "2026-08-15",
      windowEnd: "2026-08-16",
      categories: [],
      halfDay: false,
    });
    assert.deepEqual(
      plan.leftovers.map((s) => s.name),
      ["All Things West"],
    );
    assert.ok(names(plan).includes("Independence Pickin"));
  });

  it("half-day mode skips Independence", () => {
    const plan = planWeekend({
      start,
      sales: demo.sales,
      windowStart: "2026-08-15",
      windowEnd: "2026-08-16",
      categories: ["electronics", "vintage-clothes"],
      halfDay: true,
    });
    assert.deepEqual(
      plan.skipped.map((s) => s.name),
      ["Independence Pickin"],
    );
    assert.equal(names(plan)[0], "Lion Heart");
  });
});
