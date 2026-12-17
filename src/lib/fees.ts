// Cost calculator settings. Values can be set in .env / apphosting.yaml (names below) and are read
// on the server at render time, then handed to the calculator as plain data. Without them the
// defaults here apply.

export type ProjectKind = "architecture" | "interior";
export type PackageKey = "standard" | "executive" | "luxury";

/** Floors offered for a building: 0 = ground floor, 1 = first floor, … */
export const floors = ["Ground floor", "First floor", "Second floor"] as const;
export type FloorIndex = number;

export type FeeConfig = {
  /** Building cost per sq ft for each package, on the ground floor */
  building: Record<PackageKey, number>;
  /** Added to the building rate per sq ft for each floor above the ground floor */
  floorStep: number;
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
      executive: num(["FEE_BUILDING_RATE_EXECUTIVE"], 1800),
      luxury: num(["FEE_BUILDING_RATE_LUXURY"], 1800),
    },
    floorStep: num(["FEE_BUILDING_FLOOR_STEP"], 300),
    // Interiors keep the rates the calculator used before (120 per sq ft × 1 / 1.25 / 1.5).
    interior: {
      standard: num(["FEE_INTERIOR_RATE_STANDARD"], 120),
      executive: num(["FEE_INTERIOR_RATE_EXECUTIVE", "FEE_INTERIOR_RATE_PREMIUM"], 150),
      luxury: num(["FEE_INTERIOR_RATE_LUXURY"], 180),
    },
    minimum: num(["FEE_MINIMUM"], 15000),
  };
}

/**
 * Rate per sq ft. A building is priced at its package's ground-floor rate plus `floorStep` for
 * each floor up (Standard: ground ₹1,450, first ₹1,750, second ₹2,050 …). Interiors have no floor.
 */
export function rateFor(cfg: FeeConfig, kind: ProjectKind, pkg: PackageKey, floor: FloorIndex) {
  if (kind === "interior") return cfg.interior[pkg];
  const level = Math.min(Math.max(0, Math.round(floor)), floors.length - 1);
  return cfg.building[pkg] + cfg.floorStep * level;
}

/**
 * Estimate = area × rate per sq ft, never below the minimum.
 * GST, design fees and site supervision are not included (the page says so).
 */
export function estimate(cfg: FeeConfig, kind: ProjectKind, area: number, pkg: PackageKey, floor: FloorIndex) {
  const safeArea = Math.max(0, Number.isFinite(area) ? area : 0);
  const raw = Math.round(safeArea * rateFor(cfg, kind, pkg, floor));
  return raw === 0 ? 0 : Math.max(raw, cfg.minimum);
}
