// Cost calculator settings. Values come from .env (see the comments there) and are read on
// the server at build/render time, then handed to the calculator as plain data.

export type ProjectKind = "architecture" | "interior";
export type PackageKey = "standard" | "premium" | "luxury";
export type LocationKey = "guwahati" | "assam" | "northeast" | "other";

export type FeeConfig = {
  rates: Record<ProjectKind, number>;
  minimum: number;
  packages: Record<PackageKey, number>;
  locations: Record<LocationKey, number>;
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
    rates: {
      architecture: num(["FEE_RATE_ARCHITECTURE"], 150),
      interior: num(["FEE_RATE_INTERIOR"], 120),
    },
    minimum: num(["FEE_MINIMUM"], 15000),
    // The old package names are still read, so an older .env keeps working.
    packages: {
      standard: num(["FEE_PACKAGE_STANDARD", "FEE_PACKAGE_ESSENTIAL"], 1),
      premium: num(["FEE_PACKAGE_PREMIUM", "FEE_PACKAGE_COMPLETE"], 1.25),
      luxury: num(["FEE_PACKAGE_LUXURY", "FEE_PACKAGE_TURNKEY"], 1.5),
    },
    locations: {
      guwahati: num(["FEE_LOCATION_GUWAHATI"], 1),
      assam: num(["FEE_LOCATION_ASSAM"], 1.05),
      northeast: num(["FEE_LOCATION_NORTHEAST"], 1.1),
      other: num(["FEE_LOCATION_OTHER"], 1.2),
    },
  };
}

/**
 * Estimate = area × rate for the project type × package × location, never below the minimum.
 * GST, design fees and site supervision are not included (the page says so).
 */
export function estimate(cfg: FeeConfig, kind: ProjectKind, area: number, pkg: PackageKey, location: LocationKey) {
  const safeArea = Math.max(0, Number.isFinite(area) ? area : 0);
  const raw = Math.round(safeArea * cfg.rates[kind] * cfg.packages[pkg] * cfg.locations[location]);
  return raw === 0 ? 0 : Math.max(raw, cfg.minimum);
}
