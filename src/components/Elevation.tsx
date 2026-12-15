import styles from "./Elevation.module.css";

// Architect's line drawings used on the contact page, the home contact section and the footer.
// Each line draws itself in when its <Reveal> scrolls into view (see Elevation.module.css):
// every path has pathLength="1", so one dash of length 1 can be slid off to "draw" it.
// Purely decorative: hidden from screen readers.

type Line = { d: string; tone?: "ink" | "gold" | "faint"; delay?: number };

function Drawing({ viewBox, lines, label, labelAt, className }: {
  viewBox: string;
  lines: Line[];
  label?: string;
  labelAt?: { x: number; y: number };
  className?: string;
}) {
  return (
    <svg className={`${styles.draw} ${className ?? ""}`} viewBox={viewBox} fill="none" aria-hidden="true" focusable="false">
      {lines.map((l, i) => (
        <path
          key={i}
          d={l.d}
          pathLength={1}
          className={styles[l.tone ?? "ink"]}
          style={{ ["--pd" as string]: `${l.delay ?? 0}s` }}
        />
      ))}
      {label && labelAt && (
        <text x={labelAt.x} y={labelAt.y} className={styles.label} textAnchor="middle">
          {label}
        </text>
      )}
    </svg>
  );
}

/** A two-storey house with a cantilevered upper floor, trees and a dimension line naming the site. */
export function HouseElevation({ label, className }: { label?: string; className?: string }) {
  const mullionsUp = [223, 249, 276, 302, 329, 356, 382, 409, 435].map((x) => `M${x} 124V194`).join("");
  const cladding = [130, 142, 154, 166, 178, 190].map((y) => `M146 ${y}H190`).join("");
  const slats = Array.from({ length: 12 }, (_, i) => `M${86 + i * 8} 218V320`).join("");
  return (
    <Drawing
      className={className}
      viewBox="0 0 560 380"
      label={label}
      labelAt={{ x: 274, y: 354 }}
      lines={[
        { d: "M6 320H554", tone: "faint" },
        // roof slab, upper floor, lower floor
        { d: "M126 100H492V112H126Z", delay: 0.1 },
        { d: "M140 112V206H478V112", delay: 0.25 },
        { d: "M70 320V206H400", delay: 0.35 },
        { d: "M470 206V320", delay: 0.45 },
        // glazing and cladding
        { d: `M196 124H462V194H196Z${mullionsUp}`, tone: "faint", delay: 0.6 },
        { d: cladding, tone: "faint", delay: 0.7 },
        { d: "M240 320V220H388V320M277 220V320M314 220V320M351 220V320", tone: "faint", delay: 0.75 },
        { d: slats, tone: "faint", delay: 0.85 },
        { d: "M232 320V313H396V320", tone: "faint", delay: 0.95 },
        // trees and planting
        {
          d: "M40 320V252M40 272L28 258M40 264L52 250M12 236C2 214 18 196 32 202C34 182 58 178 66 194C84 190 92 212 80 224C90 238 74 254 58 246C50 258 26 258 22 246C8 250 2 240 12 236Z",
          tone: "gold",
          delay: 0.5,
        },
        {
          d: "M522 320V262M522 280L512 270M522 274L532 264M500 252C492 236 504 222 516 226C520 212 540 212 544 226C558 224 562 240 552 248C558 260 544 270 532 264C524 272 506 270 504 260C494 260 494 254 500 252Z",
          tone: "gold",
          delay: 0.65,
        },
        { d: "M176 320C180 306 198 306 202 320M196 320C200 308 216 308 220 320M404 320C408 308 424 308 428 320", tone: "gold", delay: 1 },
        // dimension line: the site, as a drawing names it
        { d: "M70 343V357M478 343V357M64 356L76 344M472 356L484 344M70 350H182M366 350H478", tone: "gold", delay: 1.1 },
      ]}
    />
  );
}

/** A long, low street of buildings and trees, for the footer. */
export function StreetElevation({ className }: { className?: string }) {
  const mullions = Array.from({ length: 15 }, (_, i) => `M${636 + i * 28} 112V138`).join("");
  return (
    <Drawing
      className={className}
      viewBox="0 0 1200 190"
      lines={[
        { d: "M0 180H1200", tone: "faint" },
        { d: "M540 90H1090V100H540Z", delay: 0.1 },
        { d: "M600 100V146H1060V100M620 112H1044V138H620Z", delay: 0.3 },
        { d: mullions, tone: "faint", delay: 0.5 },
        { d: "M560 180V146H1080V180M700 180V156H820V180M640 146V180M980 146V180", delay: 0.4 },
        { d: "M300 180V128H450V180M300 128L375 98L450 128M330 180V150H362V180M392 140H424V160H392Z", tone: "faint", delay: 0.6 },
        {
          d: "M90 180V122M90 140L80 130M90 134L100 124M64 112C56 94 70 80 84 84C88 68 110 68 114 84C130 82 136 100 124 110C132 124 116 134 102 128C94 138 72 136 70 126C58 126 56 116 64 112Z",
          tone: "gold",
          delay: 0.3,
        },
        {
          d: "M200 180V136M200 150L192 142M180 128C174 114 186 104 196 108C200 96 216 96 220 108C232 106 236 120 228 126C232 136 220 142 210 138C204 146 188 144 186 136C176 136 174 130 180 128Z",
          tone: "gold",
          delay: 0.45,
        },
        {
          d: "M1140 180V126M1140 144L1130 134M1116 116C1108 98 1122 86 1134 90C1138 76 1158 76 1162 90C1176 88 1182 104 1172 112C1178 124 1164 132 1152 128C1144 136 1124 134 1122 126C1112 126 1110 118 1116 116Z",
          tone: "gold",
          delay: 0.55,
        },
        { d: "M480 180C484 168 500 168 504 180M500 180C504 170 518 170 522 180M1086 180C1090 170 1104 170 1108 180", tone: "gold", delay: 0.8 },
      ]}
    />
  );
}
