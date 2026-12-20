// Cost calculator settings. Values can be set in .env / apphosting.yaml (names below) and are read
// on the server at render time, then handed to the calculator as plain data. Without them the
// defaults here apply.

export type ProjectKind = "architecture" | "interior";
export type PackageKey = "standard" | "executive" | "luxury";

/** Floor options for a building: 0 = single floor, 1 = G+1, 2 = G+2 (number of floors above ground) */
export const floors = ["Single floor", "G+1", "G+2"] as const;
export type FloorIndex = number;

export type FeeConfig = {
  /** Building cost per sq ft for each package */
  building: Record<PackageKey, number>;
  /** Each floor above the ground floor counts this many sq ft more than the floor below it */
  floorExtra: number;
  /** Interior cost per sq ft for each package */
  interior: Record<PackageKey, number>;
  minimum: number;
};

const num = (names: string[], fallback: number) => {
  for (const name of names) {
    const raw = process.env[name]?.trim();
    if (!raw) continue;
    const n = Number(raw.replace(/[,₹\s]/g, ""));
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return fallback;
};

export function getFeeConfig(): FeeConfig {
  return {
    building: {
      standard: num(["FEE_BUILDING_RATE_STANDARD"], 1450),
      executive: num(["FEE_BUILDING_RATE_EXECUTIVE"], 1650),
      luxury: num(["FEE_BUILDING_RATE_LUXURY"], 1850),
    },
    floorExtra: num(["FEE_BUILDING_FLOOR_EXTRA_SQFT"], 200),
    // Interiors keep the rates the calculator used before (120 per sq ft × 1 / 1.25 / 1.5).
    interior: {
      standard: num(["FEE_INTERIOR_RATE_STANDARD"], 120),
      executive: num(["FEE_INTERIOR_RATE_EXECUTIVE", "FEE_INTERIOR_RATE_PREMIUM"], 150),
      luxury: num(["FEE_INTERIOR_RATE_LUXURY"], 180),
    },
    minimum: num(["FEE_MINIMUM"], 15000),
  };
}

/** Rate per sq ft for the project type and package. */
export function rateFor(cfg: FeeConfig, kind: ProjectKind, pkg: PackageKey) {
  return kind === "interior" ? cfg.interior[pkg] : cfg.building[pkg];
}

/**
 * Area that is priced. Interiors and a single-floor building: the area entered (x).
 * A building with floors above ground counts every floor, each 200 sq ft more than the one below:
 * G+1 = x + (x + 200); G+2 = x + (x + 200) + (x + 400).
 */
export function pricedArea(cfg: FeeConfig, kind: ProjectKind, area: number, floor: FloorIndex) {
  const x = Math.max(0, Number.isFinite(area) ? area : 0);
  if (kind === "interior" || x === 0) return x;
  const upper = Math.min(Math.max(0, Math.round(floor)), floors.length - 1);
  let total = 0;
  for (let i = 0; i <= upper; i++) total += x + cfg.floorExtra * i;
  return total;
}

/**
 * Estimate = priced area × rate per sq ft, never below the minimum.
 * GST, design fees and site supervision are not included (the page says so).
 */
export function estimate(cfg: FeeConfig, kind: ProjectKind, area: number, pkg: PackageKey, floor: FloorIndex) {
  const raw = Math.round(pricedArea(cfg, kind, area, floor) * rateFor(cfg, kind, pkg));
  return raw === 0 ? 0 : Math.max(raw, cfg.minimum);
}
