// Fee calculator settings. Values come from .env (see the comments there) and are read on
// the server at build/render time, then handed to the calculator as plain data.

export type SpaceKey = "wall" | "room" | "home" | "floor" | "building" | "commercial";
export type PackageKey = "essential" | "complete" | "turnkey";
export type LocationKey = "guwahati" | "assam" | "northeast" | "other";

export type FeeConfig = {
  spaces: Record<SpaceKey, { rate: number; fixed: number | null }>;
  minimum: number;
  packages: Record<PackageKey, number>;
  locations: Record<LocationKey, number>;
  gstPercent: number;
};

const num = (name: string, fallback: number) => {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const n = Number(raw.replace(/[,₹\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};
const optional = (name: string) => {
  const raw = process.env[name]?.trim();
  if (!raw) return null;
  const n = Number(raw.replace(/[,₹\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function getFeeConfig(): FeeConfig {
  return {
    spaces: {
      wall: { rate: num("FEE_RATE_WALL", 150), fixed: optional("FEE_FIXED_WALL") },
      room: { rate: num("FEE_RATE_ROOM", 120), fixed: optional("FEE_FIXED_ROOM") },
      home: { rate: num("FEE_RATE_HOME", 100), fixed: optional("FEE_FIXED_HOME") },
      floor: { rate: num("FEE_RATE_FLOOR", 90), fixed: optional("FEE_FIXED_FLOOR") },
      building: { rate: num("FEE_RATE_BUILDING", 75), fixed: optional("FEE_FIXED_BUILDING") },
      commercial: { rate: num("FEE_RATE_COMMERCIAL", 110), fixed: optional("FEE_FIXED_COMMERCIAL") },
    },
    minimum: num("FEE_MINIMUM", 15000),
    packages: {
      essential: num("FEE_PACKAGE_ESSENTIAL", 1),
      complete: num("FEE_PACKAGE_COMPLETE", 1.25),
      turnkey: num("FEE_PACKAGE_TURNKEY", 1.5),
    },
    locations: {
      guwahati: num("FEE_LOCATION_GUWAHATI", 1),
      assam: num("FEE_LOCATION_ASSAM", 1.05),
      northeast: num("FEE_LOCATION_NORTHEAST", 1.1),
      other: num("FEE_LOCATION_OTHER", 1.2),
    },
    gstPercent: num("FEE_GST_PERCENT", 18),
  };
}

export type Estimate = {
  area: number;
  rate: number;
  fixed: boolean;
  base: number;
  packageFactor: number;
  locationFactor: number;
  beforeMinimum: number;
  minimumApplied: boolean;
  subtotal: number;
  gst: number;
  total: number;
};

/** Pure calculation shared by the UI: area × rate (or fixed price) × package × location, min fee, + GST. */
export function estimate(
  cfg: FeeConfig,
  space: SpaceKey,
  area: number,
  pkg: PackageKey,
  location: LocationKey
): Estimate {
  const s = cfg.spaces[space];
  const safeArea = Math.max(0, Number.isFinite(area) ? area : 0);
  const fixed = s.fixed != null;
  const base = fixed ? (s.fixed as number) : safeArea * s.rate;
  const packageFactor = cfg.packages[pkg];
  const locationFactor = cfg.locations[location];
  const beforeMinimum = Math.round(base * packageFactor * locationFactor);
  const minimumApplied = beforeMinimum > 0 && beforeMinimum < cfg.minimum;
  const subtotal = beforeMinimum === 0 ? 0 : Math.max(beforeMinimum, cfg.minimum);
  const gst = Math.round((subtotal * cfg.gstPercent) / 100);
  return {
    area: safeArea,
    rate: s.rate,
    fixed,
    base,
    packageFactor,
    locationFactor,
    beforeMinimum,
    minimumApplied,
    subtotal,
    gst,
    total: subtotal + gst,
  };
}
