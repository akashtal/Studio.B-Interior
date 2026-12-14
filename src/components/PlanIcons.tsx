// Two-tone icons for the home page "What are you planning?" tiles and the house-build steps.
// Strokes use currentColor; `.duo` shapes take a soft gold fill and `.acc` strokes the brand gold,
// both styled from the CSS module that renders them (see Intro.module.css / HouseBuild.module.css).
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (props: P, box = 64): P => ({
  viewBox: `0 0 ${box} ${box}`,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...props,
});

export const PlanHome = (p: P) => (
  <svg {...base(p)}>
    <path className="duo" d="M14 29 32 13l18 16z" stroke="none" />
    <path d="M9 31 32 11l23 20" />
    <path d="M42 20v-6h5v10.4" />
    <path d="M15 27v25h34V27" />
    <path className="duo" d="M28 52V41a4 4 0 0 1 8 0v11" />
    <rect className="acc" x="19" y="33" width="6" height="6" rx="1" />
    <rect className="acc" x="39" y="33" width="6" height="6" rx="1" />
    <path d="M7 52h50" />
  </svg>
);

export const PlanRenovate = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 31 25 15l14 12.5" strokeDasharray="3 3.5" />
    <path d="M11 28v24h20" strokeDasharray="3 3.5" />
    <path d="M7 52h50" />
    <rect className="duo" x="33" y="17" width="20" height="9" rx="2.5" />
    <path className="acc" d="M37 21.5h12" />
    <path d="M53 21.5h3v9H43v7" />
    <rect x="40.5" y="37.5" width="5" height="14.5" rx="2" />
  </svg>
);

export const PlanCommercial = (p: P) => (
  <svg {...base(p)}>
    <rect className="duo" x="13" y="11" width="19" height="41" rx="1" />
    <path d="M22.5 11V5" />
    <path className="acc" d="M18 18h9M18 25h9M18 32h9M18 39h9" />
    <rect x="32" y="24" width="19" height="28" rx="1" />
    <path d="M37 30h2.5M44 30h2.5M37 37h2.5M44 37h2.5" />
    <path d="M39.5 52v-6h4v6" />
    <path d="M7 52h50" />
  </svg>
);

export const PlanHospitality = (p: P) => (
  <svg {...base(p)}>
    <path className="duo" d="M12 45a20 20 0 0 1 40 0z" stroke="none" />
    <path d="M12 45a20 20 0 0 1 40 0" />
    <path className="acc" d="M19.5 39a13.5 13.5 0 0 1 7.5-9" />
    <path d="M32 25v-3" />
    <circle cx="32" cy="19.5" r="2.5" />
    <path d="M7 45h50" />
    <path d="M13 51h38" />
    <path className="acc" d="M51 9v6M48 12h6M13 13v4M11 15h4" />
  </svg>
);

export const PlanAdvisory = (p: P) => (
  <svg {...base(p)}>
    <path d="M11 9h24l8 8v14" />
    <path d="M11 9v44h20" />
    <path d="M35 9v8h8" />
    <path d="M17 21h13M17 27h17M17 33h9" />
    <circle className="duo" cx="41" cy="41" r="9.5" />
    <path className="acc" d="M37 41.5l3 3 5.5-6" />
    <path d="M48 48l7 7" strokeWidth="3" />
  </svg>
);

export const PlanUnsure = (p: P) => (
  <svg {...base(p)}>
    <path d="M32 8v46" />
    <path d="M25 54h14" />
    <path className="duo" d="M32 13h17l5.5 5.5L49 24H32z" />
    <path d="M32 28H15l-5.5 5.5L15 39h17" />
    <path className="acc" d="M17.5 31.2a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1 1-1.1 1.6" />
    <path className="acc" d="M20 37.4v.1" />
    <path className="acc" d="M37 18.5h9" />
  </svg>
);

/* ── House-build steps: small 24px marks ── */

export const StepLines = (p: P) => (
  <svg {...base(p, 24)} strokeWidth={1.5}>
    <path d="M4.5 19.5v-15l15 15z" />
    <path d="M8.5 15.5v-4l4 4z" />
    <path d="M4.5 8h2M4.5 11.5h1.5" />
  </svg>
);

export const StepSketch = (p: P) => (
  <svg {...base(p, 24)} strokeWidth={1.5}>
    <path d="M15.5 4.5l4 4L9 19H5v-4z" />
    <path d="M13.5 6.5l4 4" />
    <path d="M4 21.5c3-1.2 5 .6 8-.4" />
  </svg>
);

export const StepDesign = (p: P) => (
  <svg {...base(p, 24)} strokeWidth={1.5}>
    <path d="M3.5 11 12 4l8.5 7" />
    <path d="M6 9.2V20h12V9.2" />
    <path d="M10 20v-4.5a2 2 0 0 1 4 0V20" />
    <path d="M19 2.5v3M17.5 4h3" />
  </svg>
);

/* ---------- Cost calculator: project type ---------- */
export const CalcBuilding = (p: P) => (
  <svg {...base(p)} strokeWidth={1.6}>
    <path className="duo" d="M30 12h14v40H30z" stroke="none" />
    <path d="M30 52V12h14v40" />
    <path d="M44 26h10v26" />
    <path d="M16 52V30h14" />
    <path d="M8 52h50" />
    <path className="acc" d="M34 17h2v3h-2zM38 17h2v3h-2zM34 24h2v3h-2zM38 24h2v3h-2zM34 31h2v3h-2zM38 31h2v3h-2zM34 38h2v3h-2zM38 38h2v3h-2z" />
    <path d="M20 35h3v3h-3zM25 35h2v3h-2zM20 42h3v3h-3zM25 42h2v3h-2z" />
    <path d="M48 32h3M48 38h3M48 44h3" />
    <path d="M35 52v-5h4v5" />
  </svg>
);

export const CalcInterior = (p: P) => (
  <svg {...base(p)} strokeWidth={1.6}>
    <path className="duo" d="M12 35h28v8H12z" stroke="none" />
    <path d="M12 35v-6a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v6" />
    <path d="M8 36a3 3 0 0 1 6 0v8H38v-8a3 3 0 0 1 6 0v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" />
    <path d="M14 39h24" />
    <path d="M12 48v3M40 48v3" />
    <path className="acc" d="M48 13h8l2 7H46z" />
    <path d="M52 20v31M47 51h10" />
  </svg>
);
