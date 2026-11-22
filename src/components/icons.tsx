// One consistent line-icon set redrawn from the design PDF's mixed icons.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (props: P): P => ({
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...props,
});

export const IconHome = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 23 24 7l18 16" />
    <path d="M11 19v22h26V19" />
    <path d="M20 41V29h8v12" />
    <path d="M33 13V8h4v8.5" />
  </svg>
);

export const IconRenovate = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 23 21 9l9 8" strokeDasharray="3 3" />
    <path d="M9 20v20h10" strokeDasharray="3 3" />
    <path d="m26 30 13 13" />
    <path d="m30 22 6-6 6 6-3 3-2-2-4 4z" />
    <path d="m33 25-9 9" />
  </svg>
);

export const IconCommercial = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 41h40" />
    <path d="M8 41V24l8-3v20" />
    <path d="M16 41V13l12-6v34" />
    <path d="M28 41V17l10 5v19" />
  </svg>
);

export const IconHospitality = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 41h36" />
    <path d="M9 41V21h9" />
    <path d="M39 41V21h-9" />
    <path d="M18 41V9h12v32" />
    <path d="M24 13v8M20 17h8" />
    <path d="M22 41v-7h4v7" />
  </svg>
);

export const IconAdvisory = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 41h36" />
    <path d="M10 41V7h16v34" />
    <path d="M15 12v2M21 12v2M15 18v2M21 18v2M15 24v2M21 24v2M15 30v2M21 30v2" />
    <circle cx="35" cy="26" r="5" />
    <path d="M35 31v10" />
  </svg>
);

export const IconQuestion = (p: P) => (
  <svg {...base(p)}>
    <circle cx="24" cy="24" r="18" />
    <path d="M18.5 19a5.5 5.5 0 1 1 7.6 5.1c-1.3.6-2.1 1.8-2.1 3.2V29" />
    <circle cx="24" cy="34.5" r="0.6" fill="currentColor" />
  </svg>
);

export const IconChair = (p: P) => (
  <svg {...base(p)}>
    <path d="M13 22v-8a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v8" />
    <path d="M9 21a3 3 0 0 1 3 3v5h24v-5a3 3 0 1 1 6 0v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3z" />
    <path d="M11 36v4M37 36v4" />
  </svg>
);

export const IconHammerRoof = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 38 22 22l17 16" />
    <path d="m24 25 14-14" />
    <path d="m33 6 9 9-3 3-3-3-3 1-3-3 1-3z" />
    <path d="M20 37h2M26 37h2" />
  </svg>
);

export const IconApproved = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 22 19 12l11 10" />
    <path d="M11 20v19h8" />
    <path d="M5 39V18" />
    <circle cx="32" cy="33" r="10" />
    <path d="m27.5 33 3 3 6-6" />
  </svg>
);

export const IconLeaf = (p: P) => (
  <svg {...base(p)}>
    <path d="M24 30c-7-3-9-10-6-21 9 3 12 10 6 21z" />
    <path d="M24 30V12" />
    <path d="M6 30c9-2 15 1 18 12M42 30c-9-2-15 1-18 12" />
    <path d="M8 36c6-1 11 1 13 6M40 36c-6-1-11 1-13 6" />
  </svg>
);

export const IconChat = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 10h32a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H22l-9 7v-7H8a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" />
    <path d="M14 19h20M14 25h14" />
  </svg>
);

export const IconMail = (p: P) => (
  <svg {...base(p)}>
    <rect x="6" y="11" width="36" height="26" rx="3" />
    <path d="m7 13 17 13 17-13" />
  </svg>
);

export const IconPhone = (p: P) => (
  <svg {...base(p)}>
    <path d="M14 7h-4a3 3 0 0 0-3 3c0 17 14 31 31 31a3 3 0 0 0 3-3v-4l-8-4-4 4c-5-2-9-6-11-11l4-4z" />
    <path d="M28 7a13 13 0 0 1 13 13M28 13a7 7 0 0 1 7 7" />
  </svg>
);

export const IconPin = (p: P) => (
  <svg {...base(p)}>
    <path d="M24 43s14-12 14-24a14 14 0 0 0-28 0c0 12 14 24 14 24z" />
    <circle cx="24" cy="19" r="5" />
  </svg>
);

export const IconInstagram = (p: P) => (
  <svg {...base(p)}>
    <rect x="8" y="8" width="32" height="32" rx="9" />
    <circle cx="24" cy="24" r="7.5" />
    <circle cx="33.5" cy="14.5" r="0.8" fill="currentColor" />
  </svg>
);

export const IconYouTube = (p: P) => (
  <svg {...base(p)}>
    <rect x="5" y="11" width="38" height="26" rx="8" />
    <path d="m21 18 9 6-9 6z" fill="currentColor" />
  </svg>
);

export const IconFacebook = (p: P) => (
  <svg {...base(p)}>
    <path d="M27 42V26h6l1-6h-7v-4c0-2 1-3 3-3h4V7.5c-1-.2-3-.5-5-.5-5 0-8 3-8 8v5h-5v6h5v16" />
  </svg>
);

export const IconArrowUpRight = (p: P) => (
  <svg {...base({ viewBox: "0 0 16 16", strokeWidth: 1.2, ...p })}>
    <path d="M4 12 12 4M5.5 4H12v6.5" />
  </svg>
);

export const IconArrowRight = (p: P) => (
  <svg {...base({ viewBox: "0 0 20 12", strokeWidth: 1.2, ...p })}>
    <path d="M1 6h17M13 1l5 5-5 5" />
  </svg>
);

export const IconWall = (p: P) => (
  <svg {...base(p)}>
    <rect x="6" y="9" width="36" height="30" />
    <path d="M6 19h36M6 29h36M18 9v10M30 9v10M12 19v10M24 19v10M36 19v10M18 29v10M30 29v10" />
  </svg>
);

export const IconFloors = (p: P) => (
  <svg {...base(p)}>
    <path d="m24 8 18 8-18 8-18-8z" />
    <path d="m6 24 18 8 18-8" />
    <path d="m6 32 18 8 18-8" />
  </svg>
);

export const IconRuler = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 32 32 6l10 10-26 26z" />
    <path d="m13 25 3 3M18 20l4 4M23 15l3 3M28 10l4 4" />
  </svg>
);

export const IconWhatsApp = (p: P) => (
  <svg {...base(p)}>
    <path d="M24 6a18 18 0 0 0-15.4 27.3L6 42l9-2.5A18 18 0 1 0 24 6z" />
    <path
      d="M17.6 15.2c.7-.9 1.8-.9 2.3 0l1.7 3.1c.3.6.2 1.4-.3 1.9l-1.1 1.1c1.4 2.7 3.5 4.8 6.2 6.2l1.1-1.1c.5-.5 1.3-.6 1.9-.3l3.1 1.7c.9.5.9 1.6 0 2.3-1.7 1.7-3.8 2.2-6 1.4-4.7-1.9-8.4-5.6-10.3-10.3-.8-2.2-.3-4.3 1.4-6z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);
