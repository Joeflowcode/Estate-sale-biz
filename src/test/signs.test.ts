import { describe, expect, it } from "vitest";
import { parseUserSales } from "../lib/adapter/user";
import { parseMessySales } from "../lib/parseList";
import {
  formatSignSales,
  normalizeSignSales,
  parseSignsModelText,
  signsPrompt,
  type SignSale,
} from "../lib/signs";

const weekend = ["2026-08-15", "2026-08-16"];

const pole: SignSale[] = [
  {
    name: "Garage sale",
    address: "860 Salem Heights Ave S",
    hoursText: "Sat 8am-1pm",
    lastDay: true,
    notes: "antiques",
  },
  {
    name: "Yard sale",
    address: "4182 Barrett St S, Salem, OR",
    hoursText: "Sat/Sun 9am-3pm",
    lastDay: false,
    notes: "electronics",
  },
  {
    name: "Estate sale",
    address: "5980 Smoketree Dr SE",
    hoursText: "Sat 9am-5pm LAST DAY",
    lastDay: true,
    notes: "",
  },
  {
    name: "Huge sale",
    address: "6644 Rippling Brook Dr SE",
    hoursText: "Sat 8am-4pm",
    lastDay: false,
    notes: "tools",
  },
];

describe("pole sign transcription", () => {
  it("turns three or four signs into a parseable hunt list", () => {
    const text = formatSignSales(pole);
    const rows = parseMessySales(text, weekend);
    expect(rows.map((row) => row.address)).toEqual([
      "860 Salem Heights Ave S",
      "4182 Barrett St S, Salem, OR",
      "5980 Smoketree Dr SE",
      "6644 Rippling Brook Dr SE",
    ]);
    expect(rows[0]?.lastDay).toBe(true);
    expect(rows[1]?.hours).toHaveLength(2);

    const sales = parseUserSales(text, weekend);
    expect(sales).toHaveLength(4);
    expect(sales[0]?.lat).toBeCloseTo(44.908, 3);
    expect(sales.map((sale) => sale.name)).toEqual([
      "Garage sale",
      "Yard sale",
      "Estate sale",
      "Huge sale",
    ]);
  });

  it("drops signs that have no street number", () => {
    expect(
      normalizeSignSales([
        { name: "This way", address: "follow the arrows", hoursText: "Sat 9-2" },
        { name: "Sale", address: "123 Maple St", hoursText: "Sat 9am-2pm" },
        { name: "Sale", address: "123 Maple St", hoursText: "duplicate" },
      ]).map((sale) => sale.address),
    ).toEqual(["123 Maple St"]);
  });

  it("reads messy model JSON, including a fenced blob", () => {
    const fenced = `\`\`\`json
{"sales":[{"name":"Community sale","address":"596 NW Baker Dr","hoursText":"Sat 8am-4pm","lastDay":true,"notes":"Canby"}]}
\`\`\``;
    const sales = parseSignsModelText(fenced);
    expect(sales).toHaveLength(1);
    expect(sales[0]?.address).toBe("596 NW Baker Dr");
    expect(sales[0]?.lastDay).toBe(true);
  });

  it("includes the hunt city in the vision prompt", () => {
    expect(signsPrompt({ city: "Canby", zip: "97013" })).toMatch(/Canby 97013/);
  });
});
