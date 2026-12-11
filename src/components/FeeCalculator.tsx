"use client";

import { useEffect, useId, useMemo, useRef, useState, type ComponentType, type SVGProps } from "react";
import { useRouter } from "next/navigation";
import {
  estimate,
  type FeeConfig,
  type LocationKey,
  type PackageKey,
  type SpaceKey,
} from "@/lib/fees";
import { site, telHref } from "@/lib/site";
import { waHref } from "@/lib/links";
import { IconChair, IconCommercial, IconFloors, IconHome, IconRuler, IconWall, IconAdvisory, IconWhatsApp } from "./icons";
import styles from "./FeeCalculator.module.css";

type Space = {
  key: SpaceKey;
  label: string;
  hint: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  presets: { label: string; area: number }[];
  max: number;
  dims: [string, string];
};

const spaces: Space[] = [
  {
    key: "wall",
    label: "Single wall",
    hint: "Feature wall, TV unit, panelling",
    Icon: IconWall,
    presets: [
      { label: "8 × 8 ft", area: 64 },
      { label: "10 × 10 ft", area: 100 },
      { label: "15 × 10 ft", area: 150 },
    ],
    max: 400,
    dims: ["Width (ft)", "Height (ft)"],
  },
  {
    key: "room",
    label: "A room",
    hint: "Bedroom, living, kitchen",
    Icon: IconChair,
    presets: [
      { label: "10 × 10 ft", area: 100 },
      { label: "12 × 14 ft", area: 168 },
      { label: "15 × 20 ft", area: 300 },
    ],
    max: 800,
    dims: ["Length (ft)", "Width (ft)"],
  },
  {
    key: "home",
    label: "Full home",
    hint: "Apartment or house",
    Icon: IconHome,
    presets: [
      { label: "1 BHK", area: 600 },
      { label: "2 BHK", area: 1000 },
      { label: "3 BHK", area: 1500 },
      { label: "4 BHK", area: 2200 },
    ],
    max: 6000,
    dims: ["Length (ft)", "Width (ft)"],
  },
  {
    key: "floor",
    label: "One floor",
    hint: "A single storey",
    Icon: IconFloors,
    presets: [
      { label: "1,000", area: 1000 },
      { label: "1,500", area: 1500 },
      { label: "2,500", area: 2500 },
    ],
    max: 8000,
    dims: ["Length (ft)", "Width (ft)"],
  },
  {
    key: "building",
    label: "Whole building",
    hint: "All floors, common areas",
    Icon: IconAdvisory,
    presets: [
      { label: "3,000", area: 3000 },
      { label: "6,000", area: 6000 },
      { label: "10,000", area: 10000 },
    ],
    max: 40000,
    dims: ["Built-up length (ft)", "Width × floors (ft)"],
  },
  {
    key: "commercial",
    label: "Office / shop",
    hint: "Commercial interiors",
    Icon: IconCommercial,
    presets: [
      { label: "500", area: 500 },
      { label: "1,000", area: 1000 },
      { label: "2,500", area: 2500 },
    ],
    max: 15000,
    dims: ["Length (ft)", "Width (ft)"],
  },
];

const packages: { key: PackageKey; label: string; text: string }[] = [
  { key: "essential", label: "Essential", text: "Layout, furniture plan, materials & colours" },
  { key: "complete", label: "Complete", text: "+ 3D views, detailed drawings, lighting plan" },
  { key: "turnkey", label: "Turnkey", text: "+ vendor coordination, site supervision, styling" },
];

const locations: { key: LocationKey; label: string }[] = [
  { key: "guwahati", label: "Guwahati" },
  { key: "assam", label: "Elsewhere in Assam" },
  { key: "northeast", label: "Other Northeast states" },
  { key: "other", label: "Outside Northeast India" },
];

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const plain = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const factorText = (f: number) => (f === 1 ? "base" : `${f > 1 ? "+" : "−"}${Math.round(Math.abs(f - 1) * 100)}%`);

/** Smoothly counts the displayed total to its new value. */
function useCountUp(value: number) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const a = from.current;
    let raf = requestAnimationFrame(function tick(now) {
      const t = reduce ? 1 : Math.min(1, (now - start) / 600);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(a + (value - a) * eased);
      setShown(v);
      from.current = v;
      if (t < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

export default function FeeCalculator({ config }: { config: FeeConfig }) {
  const id = useId();
  const router = useRouter();
  const [spaceKey, setSpaceKey] = useState<SpaceKey>("home");
  const space = spaces.find((s) => s.key === spaceKey)!;
  const [area, setArea] = useState(1000);
  const [useDims, setUseDims] = useState(false);
  const [dims, setDims] = useState<[string, string]>(["", ""]);
  const [pkg, setPkg] = useState<PackageKey>("complete");
  const [location, setLocation] = useState<LocationKey>("guwahati");
  const [showDetails, setShowDetails] = useState(false);

  const isFixed = config.spaces[spaceKey].fixed != null;
  const result = useMemo(() => estimate(config, spaceKey, area, pkg, location), [config, spaceKey, area, pkg, location]);
  const total = useCountUp(result.total);

  function chooseSpace(next: Space) {
    setSpaceKey(next.key);
    setArea(next.presets[1]?.area ?? next.presets[0].area);
    setDims(["", ""]);
  }

  function setDim(i: 0 | 1, v: string) {
    const next: [string, string] = i === 0 ? [v, dims[1]] : [dims[0], v];
    setDims(next);
    const a = Number(next[0]) * Number(next[1]);
    if (a > 0) setArea(Math.round(a));
  }

  function estimateLines() {
    return [
      `Fee estimate from the website calculator:`,
      `• Space: ${space.label}${isFixed ? "" : ` — ${plain.format(result.area)} sq ft`}`,
      `• Package: ${packages.find((p) => p.key === pkg)!.label}`,
      `• Location: ${locations.find((l) => l.key === location)!.label}`,
      `• Estimate: ${inr.format(result.total)}${config.gstPercent ? ` incl. ${config.gstPercent}% GST` : ""}`,
    ];
  }

  function requestQuote() {
    const lines = estimateLines();
    window.dispatchEvent(
      new CustomEvent("studio:prefill", {
        detail: { type: spaceKey === "commercial" ? "commercial" : "interiors", message: lines.join("\n") },
      })
    );
    const form = document.getElementById("project-form");
    if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
    else router.push(`/contact?type=${spaceKey === "commercial" ? "commercial" : "interiors"}`);
  }

  const perSqft = result.area > 0 && !isFixed ? result.total / result.area : 0;

  return (
    <div className={styles.wrap}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()} aria-label="Interior design fee calculator">
        {/* 1. Space */}
        <fieldset className={styles.step}>
          <legend className={styles.legend}>
            <span className={styles.num}>(01)</span> What are we designing?
          </legend>
          <div className={styles.spaces}>
            {spaces.map((s) => (
              <label key={s.key} className={styles.space} data-checked={s.key === spaceKey ? "" : undefined}>
                <input
                  type="radio"
                  name={`${id}-space`}
                  value={s.key}
                  checked={s.key === spaceKey}
                  onChange={() => chooseSpace(s)}
                  className="sr-only"
                />
                <s.Icon width={30} height={30} className={styles.spaceIcon} />
                <span className={styles.spaceLabel}>{s.label}</span>
                <span className={styles.spaceHint}>{s.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* 2. Area */}
        <fieldset className={styles.step} disabled={isFixed}>
          <legend className={styles.legend}>
            <span className={styles.num}>(02)</span> How big is it?
          </legend>
          {isFixed ? (
            <p className={styles.fixedNote}>
              {space.label} is a fixed-price service, so the size doesn’t change the fee.
            </p>
          ) : (
            <>
              <div className={styles.areaRow}>
                <label className={styles.areaField}>
                  <span className="sr-only">Area in square feet</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={space.max * 5}
                    value={area || ""}
                    onChange={(e) => {
                      setUseDims(false);
                      setArea(Math.max(0, Math.round(Number(e.target.value))));
                    }}
                    className={styles.areaInput}
                  />
                  <span className={styles.unit}>sq ft</span>
                </label>
                <button
                  type="button"
                  className={styles.dimsToggle}
                  aria-expanded={useDims}
                  onClick={() => setUseDims((v) => !v)}
                >
                  <IconRuler width={18} height={18} /> {useDims ? "Enter area" : "Use length × width"}
                </button>
              </div>

              {useDims && (
                <div className={styles.dims}>
                  {[0, 1].map((i) => (
                    <label key={i} className={styles.dimField}>
                      <span>{space.dims[i]}</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        value={dims[i]}
                        onChange={(e) => setDim(i as 0 | 1, e.target.value)}
                        placeholder="0"
                      />
                    </label>
                  ))}
                </div>
              )}

              <input
                type="range"
                min={space.key === "wall" ? 20 : 50}
                max={space.max}
                step={space.key === "wall" ? 5 : space.max > 10000 ? 100 : 10}
                value={Math.min(area, space.max)}
                onChange={(e) => {
                  setUseDims(false);
                  setArea(Number(e.target.value));
                }}
                className={styles.range}
                aria-label="Area slider"
                style={{ ["--fill" as string]: `${(Math.min(area, space.max) / space.max) * 100}%` }}
              />
              <div className={styles.presets}>
                {space.presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className={styles.preset}
                    aria-pressed={area === p.area}
                    onClick={() => {
                      setUseDims(false);
                      setArea(p.area);
                    }}
                  >
                    {p.label}
                    {spaceKey === "home" && <small>{plain.format(p.area)} sq ft</small>}
                  </button>
                ))}
              </div>
            </>
          )}
        </fieldset>

        {/* 3. Package + location */}
        <div className={styles.twoUp}>
          <fieldset className={styles.step}>
            <legend className={styles.legend}>
              <span className={styles.num}>(03)</span> Design package
            </legend>
            <div className={styles.packages}>
              {packages.map((p) => (
                <label key={p.key} className={styles.pkg} data-checked={p.key === pkg ? "" : undefined}>
                  <input
                    type="radio"
                    name={`${id}-pkg`}
                    value={p.key}
                    checked={p.key === pkg}
                    onChange={() => setPkg(p.key)}
                    className="sr-only"
                  />
                  <span className={styles.pkgHead}>
                    {p.label}
                    <em>{factorText(config.packages[p.key])}</em>
                  </span>
                  <span className={styles.pkgText}>{p.text}</span>
                </label>
              ))}
            </div>
            <p className={styles.pkgNote}>{packages.find((p) => p.key === pkg)!.text}</p>
          </fieldset>

          <fieldset className={styles.step}>
            <legend className={styles.legend}>
              <span className={styles.num}>(04)</span> Project location
            </legend>
            <select
              className={styles.select}
              value={location}
              onChange={(e) => setLocation(e.target.value as LocationKey)}
              aria-label="Project location"
            >
              {locations.map((l) => (
                <option key={l.key} value={l.key}>
                  {l.label}
                </option>
              ))}
            </select>
            <p className={styles.small}>Locations outside Guwahati include travel and site-visit time.</p>
          </fieldset>
        </div>
      </form>

      {/* Result */}
      <aside className={styles.result} data-open={showDetails ? "" : undefined}>
        <div className={styles.resultTop} aria-live="polite">
          <p className={styles.resultLabel}>(Estimated design fee)</p>
          <p className={styles.total}>{inr.format(total)}</p>
          <p className={styles.totalSub}>
            {config.gstPercent ? `incl. ${config.gstPercent}% GST` : "total fee"}
            {perSqft > 0 && <span className={styles.perSqft}>{` · ≈ ${inr.format(perSqft)}/sq ft`}</span>}
          </p>
        </div>

        <button type="button" className={`btn ${styles.cta}`} onClick={requestQuote} disabled={result.total === 0}>
          <span className={styles.ctaLong}>Get an exact quote</span>
          <span className={styles.ctaShort}>Get quote</span>
        </button>
        <a
          href={waHref(["Hello Studio.B Architects, I'd like an exact quote.", "", ...estimateLines()].join("\n"))}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn btn-wa ${styles.wa}`}
          aria-label="Send this estimate on WhatsApp"
        >
          <IconWhatsApp width={16} height={16} />
          <span className={styles.waLabel}>Send estimate on WhatsApp</span>
        </a>

        {/* Phones: breakdown stays folded so the price bar is small */}
        <button
          type="button"
          className={styles.detailsToggle}
          aria-expanded={showDetails}
          aria-controls={`${id}-details`}
          onClick={() => setShowDetails((v) => !v)}
        >
          {showDetails ? "Hide breakdown" : "See breakdown"}
        </button>

        <div id={`${id}-details`} className={styles.details}>
          <dl className={styles.breakdown}>
            <div>
              <dt>{result.fixed ? `${space.label} (fixed price)` : `${plain.format(result.area)} sq ft × ${inr.format(result.rate)}`}</dt>
              <dd>{inr.format(result.base)}</dd>
            </div>
            <div>
              <dt>{packages.find((p) => p.key === pkg)!.label} package</dt>
              <dd>{factorText(result.packageFactor)}</dd>
            </div>
            <div>
              <dt>{locations.find((l) => l.key === location)!.label}</dt>
              <dd>{factorText(result.locationFactor)}</dd>
            </div>
            {result.minimumApplied && (
              <div className={styles.min}>
                <dt>Minimum project fee applied</dt>
                <dd>{inr.format(config.minimum)}</dd>
              </div>
            )}
            <div className={styles.rule}>
              <dt>Design fee</dt>
              <dd>{inr.format(result.subtotal)}</dd>
            </div>
            {config.gstPercent > 0 && (
              <div>
                <dt>GST {config.gstPercent}%</dt>
                <dd>{inr.format(result.gst)}</dd>
              </div>
            )}
          </dl>

          <a href={telHref(site.phones[0])} className={styles.call}>
            or call +91 {site.phones[0]}
          </a>
          <p className={styles.disclaimer}>
            The total cost is an approximate budget estimate and may vary based on your location, area, materials,
            and other project requirements. The final cost will be confirmed after a site visit.
          </p>
        </div>
      </aside>
    </div>
  );
}
