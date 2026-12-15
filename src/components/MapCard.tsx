import { site } from "@/lib/site";
import styles from "./MapCard.module.css";

/**
 * A drawn map of the studio's neighbourhood that opens Google Maps.
 * Lighter than an embedded Google map (no third-party frame, no tracking), and drawn in the site's
 * own colours. The streets are illustrative, not to scale.
 */
export default function MapCard({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <a
      className={`${styles.card} ${compact ? styles.compact : ""} ${className ?? ""}`}
      href={site.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${site.name}, ${site.address.city}, in Google Maps (opens in a new tab)`}
    >
      <svg className={styles.map} viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="400" height="240" className={styles.land} />
        <g className={styles.blocks}>
          <rect x="18" y="16" width="92" height="58" rx="3" />
          <rect x="128" y="16" width="70" height="44" rx="3" />
          <rect x="18" y="94" width="64" height="62" rx="3" />
          <rect x="100" y="120" width="92" height="40" rx="3" />
          <rect x="18" y="176" width="120" height="48" rx="3" />
          <rect x="214" y="150" width="62" height="74" rx="3" />
          <rect x="236" y="20" width="44" height="48" rx="3" />
        </g>
        <path className={styles.river} d="M300 -10C286 40 330 70 318 120C306 170 350 200 340 250" />
        <g className={styles.roads}>
          <path d="M-10 84H420" />
          <path d="M92 -10V250" />
          <path d="M-10 166C80 160 150 140 206 112C250 90 290 96 420 104" />
          <path d="M206 -10V112" />
        </g>
        <g className={styles.lanes}>
          <path d="M150 84V140" />
          <path d="M206 112L196 250" />
          <path d="M20 128H92" />
        </g>
      </svg>
      <span className={styles.pin} aria-hidden="true">
        <svg viewBox="0 0 24 32" width="22" height="30">
          <path d="M12 1C6 1 1.5 5.4 1.5 11.2 1.5 19 12 31 12 31s10.5-12 10.5-19.8C22.5 5.4 18 1 12 1Z" />
          <circle cx="12" cy="11" r="3.6" />
        </svg>
        <span className={styles.pinLabel}>{site.name}</span>
      </span>
      <span className={styles.corner} aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 2h5v5M14 2 7.5 8.5M12 10v3.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5H6" />
        </svg>
      </span>
      <span className={styles.cta}>
        View on Google Maps <span aria-hidden="true">→</span>
      </span>
    </a>
  );
}
