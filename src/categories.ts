import type { CategoryId } from "./types.ts";

export const CATEGORIES: { id: CategoryId; label: string; hint: string }[] = [
  { id: "electronics", label: "Electronics", hint: "TVs, stereos, gadgets" },
  { id: "vintage-clothes", label: "Vintage clothes", hint: "Antiques, apparel" },
  { id: "games-consoles", label: "Games / consoles", hint: "PlayStation, Nintendo" },
  { id: "crts", label: "CRTs", hint: "Tube TVs, monitors" },
  { id: "tools", label: "Tools", hint: "Shop, garden, hardware" },
  { id: "furniture", label: "Furniture", hint: "Wood, mid-century" },
  { id: "jewelry", label: "Jewelry", hint: "Gold, costume, watches" },
  { id: "records", label: "Records", hint: "Vinyl, hi-fi" },
  { id: "cameras", label: "Cameras", hint: "Film, lenses, glass" },
  { id: "toys", label: "Toys", hint: "Vintage, hobby, diecast" },
];

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}
