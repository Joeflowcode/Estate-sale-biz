export type CategoryId =
  | "electronics"
  | "vintage-clothes"
  | "games-consoles"
  | "crts"
  | "tools"
  | "furniture"
  | "jewelry"
  | "records"
  | "cameras"
  | "toys";

export type SaleKind = "estate" | "garage" | "flea" | "moving";

export type DataSource = "demo" | "paste" | "feed";

export type RouteRole = "FIRST" | "NEXT" | "LAST";

export interface Coords {
  lat: number;
  lng: number;
}

export interface GeoPoint extends Coords {
  label: string;
}

export interface SaleHours {
  date: string;
  open: string;
  close: string;
}

export interface SaleTag {
  category: CategoryId;
  inferred: boolean;
}

export interface Sale {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  coords: Coords;
  hours: SaleHours[];
  tags: SaleTag[];
  extras?: string[];
  kind: SaleKind;
  lastCall?: boolean;
  notes?: string;
  source: DataSource;
}

export interface DemoFile {
  region: string;
  weekend: { start: string; end: string };
  sourceNote: string;
  startSuggestion: { address: string; coords: Coords };
  sales: Sale[];
}

export interface HuntInput {
  startAddress: string;
  city: string;
  zip: string;
  windowStart: string;
  windowEnd: string;
  categories: CategoryId[];
  halfDay: boolean;
  source: DataSource;
  pasteText: string;
}

export interface RouteStop extends Sale {
  role: RouteRole;
  stopIndex: number;
  stopCount: number;
  closeLabel: string;
  hoursLabel: string;
  why: string;
  mapsUrl: string;
  driveMilesFromPrev: number;
  driveMinutesFromPrev: number;
  eta?: string;
}

export interface WeekendPlan {
  primaryDate: string;
  start: GeoPoint;
  stops: RouteStop[];
  leftovers: RouteStop[];
  skipped: RouteStop[];
  multiStopMapsUrl: string;
  notes: string[];
}
