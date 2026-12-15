"use client";

import { useEffect, useId, useMemo, useRef, useState, type ComponentType, type SVGProps } from "react";
import { useRouter } from "next/navigation";
import { estimate, type FeeConfig, type LocationKey, type PackageKey, type ProjectKind } from "@/lib/fees";
import { waHref } from "@/lib/links";
import { IconRuler, IconWhatsApp } from "./icons";
import { CalcBuilding, CalcInterior } from "./PlanIcons";
import styles from "./FeeCalculator.module.css";

const kinds: { key: ProjectKind; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { key: "architecture", label: "Architectural building", Icon: CalcBuilding },
  { key: "interior", label: "Interiors", Icon: CalcInterior },
];

const packages: { key: PackageKey; label: string }[] = [
  { key: "standard", label: "Standard" },
  { key: "premium", label: "Premium" },
  { key: "luxury", label: "Luxury" },
];

const locations: { key: LocationKey; label: string }[] = [
  { key: "guwahati", label: "Guwahati" },
  { key: "assam", label: "Elsewhere in Assam" },
  { key: "northeast", label: "Other Northeast states" },
  { key: "other", label: "Outside Northeast India" },
];

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const plain = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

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
  const [kind, setKind] = useState<ProjectKind>("architecture");
  const [area, setArea] = useState(1000);
  const [useDims, setUseDims] = useState(false);
  const [dims, setDims] = useState<[string, string]>(["", ""]);
  const [pkg, setPkg] = useState<PackageKey>("premium");
  const [location, setLocation] = useState<LocationKey>("guwahati");

  // The result is named for what is being estimated.
  const resultLabel = kind === "interior" ? "Estimated interior execution cost" : "Estimated construction cost";
  const result = useMemo(() => estimate(config, kind, area, pkg, location), [config, kind, area, pkg, location]);
  const total = useCountUp(result);

  function setDim(i: 0 | 1, v: string) {
    const next: [string, string] = i === 0 ? [v, dims[1]] : [dims[0], v];
    setDims(next);
    const a = Number(next[0]) * Number(next[1]);
    if (a > 0) setArea(Math.round(a));
  }

  function estimateLines() {
    return [
      `Estimate from the website calculator:`,
      `• Project: ${kinds.find((k) => k.key === kind)!.label}`,
      `• Area: ${plain.format(area)} sq ft`,
      `• Package: ${packages.find((p) => p.key === pkg)!.label}`,
      `• Location: ${locations.find((l) => l.key === location)!.label}`,
      `• ${resultLabel}: ${inr.format(result)}`,
    ];
  }

  function requestQuote() {
    const type = kind === "interior" ? "interiors" : "build-home";
    window.dispatchEvent(new CustomEvent("studio:prefill", { detail: { type, message: estimateLines().join("\n") } }));
    const form = document.getElementById("project-form");
    if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
    else router.push(`/contact?type=${type}`);
  }

  return (
    <div className={styles.wrap}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()} aria-labelledby={`${id}-title`}>
        <h3 id={`${id}-title`} className={styles.calcTitle}>
          Estimated Project Cost Calculator
        </h3>
        {/* 1. Project type */}
        <fieldset className={styles.step}>
          <legend className={styles.legend}>
            <span className={styles.num}>(01)</span> What are we designing?
          </legend>
          <div className={styles.spaces}>
            {kinds.map((k) => (
              <label key={k.key} className={styles.space} data-checked={k.key === kind ? "" : undefined}>
                <input
                  type="radio"
                  name={`${id}-kind`}
                  value={k.key}
                  checked={k.key === kind}
                  onChange={() => setKind(k.key)}
                  className="sr-only"
                />
                <k.Icon width={40} height={40} className={styles.spaceIcon} />
                <span className={styles.spaceLabel}>{k.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* 2. Area */}
        <fieldset className={styles.step}>
          <legend className={styles.legend}>
            <span className={styles.num}>(02)</span> How big is it?
          </legend>
          <div className={styles.areaRow}>
            <label className={styles.areaField}>
              <span className="sr-only">Area in square feet</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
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
              {["Length (ft)", "Width (ft)"].map((label, i) => (
                <label key={label} className={styles.dimField}>
                  <span>{label}</span>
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
        </fieldset>

        {/* 3. Package + 4. Location */}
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
                  <span className={styles.pkgHead}>{p.label}</span>
                </label>
              ))}
            </div>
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
          </fieldset>
        </div>
      </form>

      {/* Result */}
      <aside className={styles.result}>
        <div className={styles.resultTop} aria-live="polite">
          <p className={styles.resultLabel}>({resultLabel})</p>
          <p className={styles.total}>{inr.format(total)}</p>
        </div>
        <button type="button" className={`btn ${styles.cta}`} onClick={requestQuote} disabled={result === 0}>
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
      </aside>

      {/* Estimate information */}
      <section className={styles.info} aria-labelledby={`${id}-info`}>
        <div className={styles.infoHead}>
          <span className={styles.infoIcon} aria-hidden="true">i</span>
          <div className={styles.infoBody}>
            <h3 id={`${id}-info`} className={styles.infoTitle}>
              Estimate Information
            </h3>
            <p>
              The amount displayed is an indicative construction cost estimate based on the details provided in the
              parameters considered in this calculator.
            </p>
            <p>
              The final project cost may vary depending on site conditions, material and finish selections, specific
              project requirements and scope of work. Design fees, site supervision charges and applicable GST are not
              included in this estimate and will be assessed separately, wherever applicable.
            </p>
          </div>
        </div>
        <p className={styles.infoFoot}>A detailed cost assessment will be provided following a project-specific evaluation.</p>
      </section>
    </div>
  );
}
