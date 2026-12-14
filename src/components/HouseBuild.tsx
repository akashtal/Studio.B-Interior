"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./HouseBuild.module.css";
import { StepDesign, StepLines, StepSketch } from "./PlanIcons";

/*
 * "From the first idea to the final space": the house designs itself as you scroll.
 *   0.00–0.48  gold blueprint lines draw in, stroke by stroke
 *   0.35–0.50  the pencil sketch fades in on top of the lines (same coordinates)
 *   0.50–0.80  the full-colour design wipes in from left to right
 *   0.82–0.97  interior and downlights switch on
 * Scroll progress is written to --p (0–1); every stage is pure CSS from there.
 * All geometry is traced in the sketch's own 1074×551 pixel space so the layers line up.
 */

const W = 1074;
const H = 551;

type Stroke = { d: string; s: number };

// Blueprint strokes, grouped in drawing order (s = start point on the 0–1 scroll scale).
const strokes: Stroke[] = [
  // ground + paving
  { d: "M30 445 L1040 452", s: 0 },
  { d: "M110 470 L760 483", s: 0.02 },
  { d: "M330 500 L930 506", s: 0.03 },
  // main volumes
  { d: "M518 182 L518 447", s: 0.05 },
  { d: "M655 140 L655 452", s: 0.06 },
  { d: "M518 447 L655 452", s: 0.07 },
  { d: "M655 140 L740 232 L740 447", s: 0.08 },
  { d: "M215 333 L215 440 M230 332 L230 441", s: 0.09 },
  { d: "M372 320 L372 443", s: 0.1 },
  { d: "M215 440 L518 446", s: 0.1 },
  { d: "M735 330 L735 448 L848 451 L848 322", s: 0.11 },
  { d: "M848 322 L868 312 L868 446 L848 451", s: 0.12 },
  // slabs
  { d: "M200 315 L518 288 M200 332 L518 305 M200 315 L200 332", s: 0.13 },
  { d: "M225 298 L518 265", s: 0.14 },
  { d: "M673 330 L868 312 M675 305 L866 298", s: 0.15 },
  // roof
  { d: "M318 213 L770 63 L864 216", s: 0.16 },
  { d: "M324 228 L780 76 L858 228 L864 216 M318 213 L324 228", s: 0.18 },
  // glazing + details
  { d: "M372 232 L518 205 M372 232 L372 282", s: 0.2 },
  { d: "M420 223 L420 276 M470 214 L470 270", s: 0.21 },
  { d: "M410 316 L410 443 M470 310 L470 444", s: 0.22 },
  { d: "M740 232 L790 230 L790 300", s: 0.22 },
  { d: "M675 288 L850 266 L866 270 M675 288 L675 330", s: 0.23 },
  { d: "M680 330 L680 446", s: 0.24 },
  { d: "M585 162 L585 450 M518 262 L655 244 M518 352 L655 343", s: 0.25 },
  { d: "M425 425 L425 400 L515 398 L515 424 Z", s: 0.26 },
  // landscape
  { d: "M118 432 L116 330 L108 260 M116 330 L80 280 M114 300 L150 250 M110 270 L95 215", s: 0.27 },
  { d: "M945 445 L948 330 L940 200 M948 330 L980 270 M944 260 L915 190 M946 290 L975 210", s: 0.28 },
  { d: "M560 446 Q575 420 585 400 M585 446 Q590 418 600 405 M770 446 Q785 425 795 410", s: 0.28 },
];

const stages = ["Lines", "Sketch", "Design"] as const;
const stepIcons = [StepLines, StepSketch, StepDesign];

export default function HouseBuild() {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      const id = requestAnimationFrame(() => setStage(2));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the drawing's top enters the viewport, 1 when its bottom reaches 55% of the viewport.
      const start = vh;
      const end = vh * 0.55 - r.height;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      el.style.setProperty("--p", p.toFixed(4));
      const s = p < 0.35 ? 0 : p < 0.5 ? 1 : 2;
      if (s !== last) {
        last = s;
        setStage(s);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <figure className={styles.figure}>
      <div
        ref={ref}
        className={styles.stage}
        role="img"
        aria-label="A contemporary two-storey house drawn from first lines to pencil sketch to a full-colour design"
      >
        {/* 3 — full-colour design (wipes in) */}
        <svg className={styles.color} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <defs>
            <linearGradient id="hb-glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b4850" />
              <stop offset="1" stopColor="#24302f" />
            </linearGradient>
            <linearGradient id="hb-warm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd796" />
              <stop offset="1" stopColor="#e8961e" />
            </linearGradient>
            <linearGradient id="hb-wood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#b7834b" />
              <stop offset="1" stopColor="#8f5c2e" />
            </linearGradient>
            <linearGradient id="hb-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9ccb6" />
              <stop offset="1" stopColor="#eae1ce" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="hb-sky" cx="0.55" cy="0.45" r="0.6">
              <stop offset="0" stopColor="#f7e3c4" />
              <stop offset="1" stopColor="#f2ebdd" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hb-lamp" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffe2a8" />
              <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
            </radialGradient>
            <pattern id="hb-slats" width="9" height="10" patternUnits="userSpaceOnUse">
              <rect width="9" height="10" fill="url(#hb-wood)" />
              <rect x="7.5" width="1.5" height="10" fill="#6f4522" opacity="0.45" />
            </pattern>
            <pattern id="hb-stone" width="28" height="14" patternUnits="userSpaceOnUse">
              <rect width="28" height="14" fill="#cdbb9f" />
              <path d="M0 13.5 H28 M14 0 V7 M0 7 H28 M7 7 V14 M21 7 V14" stroke="#b39d7e" strokeWidth="0.8" />
            </pattern>
          </defs>

          <ellipse cx="560" cy="250" rx="520" ry="240" fill="url(#hb-sky)" />
          <path d="M20 445 L1050 452 L1050 530 L20 525 Z" fill="url(#hb-ground)" />
          <path d="M60 455 L1010 462 L1010 470 L60 466 Z" fill="#9db07f" opacity="0.55" />
          <ellipse cx="540" cy="452" rx="370" ry="13" fill="#46231a" opacity="0.16" />

          {/* trees + shrubs (behind house edges) */}
          <g fill="#8ea16f">
            <ellipse cx="115" cy="250" rx="68" ry="74" opacity="0.9" />
            <ellipse cx="78" cy="292" rx="44" ry="40" opacity="0.85" />
            <ellipse cx="152" cy="288" rx="46" ry="42" opacity="0.85" />
          </g>
          <path d="M118 432 L116 330 L108 260" stroke="#6b4a2f" strokeWidth="5" fill="none" />
          <ellipse cx="944" cy="255" rx="36" ry="112" fill="#7d9561" opacity="0.9" />
          <path d="M945 445 L948 330 L940 200" stroke="#6b4a2f" strokeWidth="4" fill="none" />

          {/* lower-left wing */}
          <path d="M215 333 L230 332 L230 441 L215 440 Z" fill="#e3dacb" />
          <path d="M230 332 L372 320 L372 443 L230 441 Z" fill="url(#hb-stone)" />
          <path d="M372 320 L518 305 L518 446 L372 443 Z" fill="url(#hb-glass)" />
          <path className={styles.glow} d="M372 320 L518 305 L518 446 L372 443 Z" fill="url(#hb-warm)" />
          <path d="M425 425 L425 400 L515 398 L515 424 Z" fill="#efe3cd" />
          <path d="M410 316 L414 316 L414 443 L410 443 Z M470 310 L474 310 L474 444 L470 444 Z" fill="#efe9df" />

          {/* terrace slab + upper glazing */}
          <path d="M372 232 L518 205 L518 265 L372 282 Z" fill="url(#hb-glass)" />
          <path className={styles.glow} d="M372 232 L518 205 L518 265 L372 282 Z" fill="url(#hb-warm)" opacity="0.9" />
          <path d="M225 298 L518 265 L518 288 L200 315 Z" fill="#e8e0d2" />
          <path d="M200 315 L518 288 L518 305 L200 332 Z" fill="#f6f1e9" />
          <path d="M228 298 L372 282 L372 286 L228 302 Z" fill="#cfc4b2" />

          {/* tall central block */}
          <path d="M518 182 L655 140 L655 452 L518 447 Z" fill="#f4efe7" />
          <path d="M655 140 L740 232 L740 447 L655 452 Z" fill="#d9cfc0" />
          <path d="M680 330 L735 330 L735 446 L680 446 Z" fill="url(#hb-glass)" />
          <path className={styles.glow} d="M680 330 L735 330 L735 446 L680 446 Z" fill="url(#hb-warm)" />

          {/* right wing: upper glass box, balcony, timber box */}
          <path d="M740 232 L790 230 L790 300 L740 305 Z" fill="url(#hb-glass)" />
          <path className={styles.glow} d="M740 232 L790 230 L790 300 L740 305 Z" fill="url(#hb-warm)" opacity="0.85" />
          <path d="M673 305 L866 298 L868 312 L673 330 Z" fill="#f6f1e9" />
          <path d="M675 288 L850 266 L866 270 L866 298 L675 305 Z" fill="#a9c4cf" opacity="0.45" />
          <path d="M735 330 L848 322 L848 451 L735 448 Z" fill="url(#hb-slats)" />
          <path d="M848 322 L868 312 L868 446 L848 451 Z" fill="#7f5129" />

          {/* roof: timber soffit + white fascia */}
          <path d="M324 228 L518 163 L518 205 L372 232 Z" fill="url(#hb-wood)" />
          <path d="M518 163 L780 76 L858 228 L790 230 L740 232 L655 140 L518 182 Z" fill="url(#hb-wood)" />
          <path d="M318 213 L770 63 L780 76 L324 228 Z" fill="#faf7f1" />
          <path d="M770 63 L864 216 L858 228 L780 76 Z" fill="#e6ddcf" />

          {/* shrubs in front */}
          <g fill="#6f8752">
            <ellipse cx="585" cy="441" rx="32" ry="13" />
            <ellipse cx="790" cy="443" rx="26" ry="11" />
            <ellipse cx="150" cy="438" rx="42" ry="13" />
            <ellipse cx="905" cy="441" rx="36" ry="13" />
          </g>

          {/* downlights in the soffit */}
          <g className={styles.lamps}>
            {[
              [450, 205],
              [560, 172],
              [625, 152],
              [700, 125],
              [790, 150],
              [820, 205],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="26" fill="url(#hb-lamp)" />
            ))}
          </g>
        </svg>

        {/* 2 — pencil sketch, traced coordinates match these layers */}
        <Image
          src="/images/architecture-sketch.jpg"
          alt=""
          fill
          sizes="(max-width: 809px) 100vw, 45vw"
          className={styles.sketch}
        />

        {/* 1 — blueprint lines */}
        <svg className={styles.lines} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {strokes.map(({ d, s }) => (
            <path key={d} d={d} pathLength={1} style={{ ["--s" as string]: s }} />
          ))}
        </svg>

        <span className={styles.edge} aria-hidden="true" />
      </div>

      <figcaption className={styles.steps}>
        {stages.map((label, i) => {
          const Icon = stepIcons[i];
          return (
            <span
              key={label}
              className={styles.step}
              data-active={i <= stage ? "" : undefined}
              data-current={i === stage ? "" : undefined}
            >
              <span className={styles.stepDot}>
                <Icon width={18} height={18} />
              </span>
              <span className={styles.stepText}>
                <span className={styles.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                <span className={`label label-sm ${styles.stepLabel}`}>{label}</span>
              </span>
            </span>
          );
        })}
      </figcaption>
    </figure>
  );
}
