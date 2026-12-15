import styles from "./Sketch.module.css";

// Sepia pencil sketches of modern buildings among trees, for the contact page.
// Lines draw themselves in (pathLength=1 dash trick) and the foliage fades in after them,
// once the surrounding <Reveal> sets data-in. Decorative: hidden from screen readers.

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const f = (n: number) => Math.round(n * 10) / 10;
const seg = (a: Pt, b: Pt) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
const poly = (...p: Pt[]) => `M${p.map((q) => `${f(q[0])} ${f(q[1])}`).join("L")}`;

/** Vertical mullions across a wall face, between its top edge (a→b) and bottom edge (c→d). */
function mullions(a: Pt, b: Pt, c: Pt, d: Pt, n: number, from = 0, to = 1) {
  let s = "";
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    s += seg(lerp(a, b, t), lerp(c, d, t));
  }
  return s;
}
/** A horizontal line across a wall face, at height fraction h between top and bottom edges. */
const band = (a: Pt, b: Pt, c: Pt, d: Pt, h: number, from = 0, to = 1) =>
  seg(lerp(lerp(a, c, h), lerp(b, d, h), from), lerp(lerp(a, c, h), lerp(b, d, h), to));

// Deterministic pseudo-random numbers, so server and browser draw the same leaves.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Canopy = [cx: number, cy: number, r: number, n: number];
function Foliage({ canopies, seed, delay = 0 }: { canopies: Canopy[]; seed: number; delay?: number }) {
  const rand = rng(seed);
  const leaves: { x: number; y: number; rx: number; ry: number; a: number; o: number }[] = [];
  for (const [cx, cy, r, n] of canopies) {
    for (let i = 0; i < n; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * r;
      leaves.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist * 0.85,
        rx: 2.2 + rand() * 3,
        ry: 1.2 + rand() * 1.6,
        a: rand() * 180,
        o: 0.25 + rand() * 0.5,
      });
    }
  }
  return (
    <g className={styles.foliage} style={{ ["--fd" as string]: `${delay}s` }}>
      {leaves.map((l, i) => (
        <ellipse
          key={i}
          cx={f(l.x)}
          cy={f(l.y)}
          rx={f(l.rx)}
          ry={f(l.ry)}
          transform={`rotate(${f(l.a)} ${f(l.x)} ${f(l.y)})`}
          fillOpacity={f(l.o)}
        />
      ))}
    </g>
  );
}

function Lines({ lines }: { lines: { d: string; w?: "fine" | "main"; delay?: number }[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <path
          key={i}
          d={l.d}
          pathLength={1}
          className={`${styles.line} ${l.w === "fine" ? styles.fine : ""}`}
          style={{ ["--pd" as string]: `${l.delay ?? 0}s` }}
        />
      ))}
    </>
  );
}

/** Two-storey glass house with a cantilevered upper floor, a tall tree to the right. */
export function SketchHouse({ className }: { className?: string }) {
  // Upper volume: near edge at x=200; left face recedes to x=40, right face to x=330.
  const uA: Pt = [200, 46], uB: Pt = [40, 92], uC: Pt = [330, 68];
  const uA2: Pt = [200, 156], uB2: Pt = [40, 186], uC2: Pt = [330, 164];
  // Lower volume, set back under it.
  const lA: Pt = [214, 154], lB: Pt = [96, 175], lC: Pt = [300, 160];
  const lA2: Pt = [214, 280], lB2: Pt = [96, 268], lC2: Pt = [300, 272];
  return (
    <svg className={`${styles.sketch} ${className ?? ""}`} viewBox="0 0 440 330" fill="none" aria-hidden="true" focusable="false">
      <Foliage seed={7} delay={1.2} canopies={[[52, 262, 34, 70], [18, 284, 22, 34], [150, 292, 20, 26]]} />
      <Lines
        lines={[
          // roof slab
          { d: poly([32, 86], [200, 36], [338, 60]), delay: 0 },
          { d: poly([32, 94], [200, 46], [338, 68]) + seg([32, 86], [32, 94]) + seg([338, 60], [338, 68]), delay: 0.2 },
          // upper volume
          { d: seg(uA, uA2) + seg(uB, uB2) + seg(uC, uC2) + poly(uB2, uA2, uC2), delay: 0.4 },
          { d: band(uB, uA, uB2, uA2, 0.12) + band(uA, uC, uA2, uC2, 0.12) + band(uB, uA, uB2, uA2, 0.88) + band(uA, uC, uA2, uC2, 0.88), w: "fine", delay: 0.7 },
          { d: mullions(uB, uA, uB2, uA2, 9, 0.05, 0.95), w: "fine", delay: 0.9 },
          { d: mullions(uA, uC, uA2, uC2, 6, 0.08, 0.92), w: "fine", delay: 1.05 },
          // lower volume
          { d: seg(lA, lA2) + seg(lB, lB2) + seg(lC, lC2) + poly(lB2, lA2, lC2), delay: 0.8 },
          { d: mullions(lB, lA, lB2, lA2, 5, 0.1, 0.9), w: "fine", delay: 1.1 },
          { d: band(lB, lA, lB2, lA2, 0.5, 0.1, 0.9) + mullions(lA, lC, lA2, lC2, 3, 0.15, 0.85), w: "fine", delay: 1.2 },
          // plinth, steps and ground
          { d: poly([80, 272], [214, 288], [318, 278]) + poly([200, 294], [244, 290]), w: "fine", delay: 1.3 },
          { d: "M0 300C80 296 160 302 240 298C320 294 380 300 440 296", w: "fine", delay: 1.4 },
          // tall tree on the right
          { d: "M394 300C392 250 396 200 390 140M391 210C372 196 360 186 352 170M392 180C408 166 416 150 420 132M390 150C380 132 376 118 378 100", delay: 1 },
          // small trunks on the left
          { d: "M52 300V266M52 280L40 268M18 300V286", w: "fine", delay: 1.1 },
        ]}
      />
      <Foliage seed={3} delay={1.5} canopies={[[388, 112, 40, 120], [412, 160, 30, 70], [356, 168, 28, 60], [400, 210, 26, 50], [368, 236, 20, 30]]} />
    </svg>
  );
}

/** A long, low pavilion receding to the left, with trees and planting. */
export function SketchPavilion({ className }: { className?: string }) {
  const a: Pt = [900, 74], b: Pt = [330, 152], c: Pt = [1080, 98];
  const a2: Pt = [900, 196], b2: Pt = [330, 204], c2: Pt = [1080, 190];
  const wA: Pt = [560, 120], wA2: Pt = [560, 201];
  return (
    <svg className={`${styles.sketch} ${className ?? ""}`} viewBox="0 0 1200 230" fill="none" aria-hidden="true" focusable="false">
      <Lines
        lines={[
          // roof slab
          { d: poly([318, 148], [900, 62], [1094, 90]), delay: 0 },
          { d: poly([318, 156], [900, 72], [1094, 98]) + seg([318, 148], [318, 156]) + seg([1094, 90], [1094, 98]), delay: 0.2 },
          // walls
          { d: seg(a, a2) + seg(b, b2) + seg(c, c2) + poly(b2, a2, c2), delay: 0.4 },
          { d: seg(wA, wA2), delay: 0.6 },
          // glazing on the long face
          { d: band(wA, a, wA2, a2, 0.1) + band(wA, a, wA2, a2, 0.9), w: "fine", delay: 0.7 },
          { d: mullions(wA, a, wA2, a2, 18, 0.02, 0.98), w: "fine", delay: 0.85 },
          // solid wing with a band window
          { d: band(b, wA, b2, wA2, 0.35, 0.05, 0.95) + band(b, wA, b2, wA2, 0.6, 0.05, 0.95) + mullions(b, wA, b2, wA2, 8, 0.05, 0.95).replace(/M/g, "M"), w: "fine", delay: 1 },
          // fins on the short face
          { d: mullions(a, c, a2, c2, 7, 0.1, 0.9), w: "fine", delay: 1.05 },
          // ground
          { d: "M0 212C200 208 400 214 600 210C800 206 1000 212 1200 208", w: "fine", delay: 1.2 },
          // trees
          { d: "M120 212C118 180 124 150 118 110M120 160C104 148 96 136 92 120M121 140C136 128 144 116 148 100M210 212C208 190 212 170 206 146M60 212C60 196 62 186 58 172", delay: 0.9 },
        ]}
      />
      <Foliage
        seed={11}
        delay={1.4}
        canopies={[
          [118, 92, 52, 150],
          [72, 140, 34, 60],
          [166, 120, 34, 70],
          [208, 132, 30, 60],
          [270, 188, 20, 30],
          [1130, 178, 30, 50],
          [1180, 192, 22, 30],
          [440, 202, 16, 22],
          [980, 200, 18, 26],
        ]}
      />
    </svg>
  );
}
