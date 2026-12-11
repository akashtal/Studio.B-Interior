import type { ReactElement, SVGProps } from "react";
import { site, type SocialLabel } from "@/lib/site";
import styles from "./SocialLinks.module.css";

// Brand marks drawn on a 24 × 24 grid in each network's own colours, so visitors recognise them at a glance.
// `mono` draws the same shape in the current text colour (for buttons).

type IconProps = SVGProps<SVGSVGElement> & { uid: string; mono?: boolean };
const svg = (p: SVGProps<SVGSVGElement>) => ({ viewBox: "0 0 24 24", "aria-hidden": true as const, focusable: "false" as const, ...p });

export function InstagramMark({ uid, mono, ...p }: IconProps) {
  const paint = mono ? "currentColor" : `url(#${uid}-ig)`;
  return (
    <svg {...svg(p)}>
      {!mono && (
        <defs>
          <linearGradient id={`${uid}-ig`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#FEDA75" />
            <stop offset="0.25" stopColor="#FA7E1E" />
            <stop offset="0.55" stopColor="#D62976" />
            <stop offset="0.8" stopColor="#962FBF" />
            <stop offset="1" stopColor="#4F5BD5" />
          </linearGradient>
        </defs>
      )}
      <rect x="3.1" y="3.1" width="17.8" height="17.8" rx="5.2" fill="none" stroke={paint} strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke={paint} strokeWidth="2.2" />
      <circle cx="17.35" cy="6.65" r="1.35" fill={paint} />
    </svg>
  );
}

const YT_BODY =
  "M22.5 7.2a2.9 2.9 0 0 0-2-2C18.6 4.7 12 4.7 12 4.7s-6.6 0-8.5.5a2.9 2.9 0 0 0-2 2C1 9.1 1 12 1 12s0 2.9.5 4.8a2.9 2.9 0 0 0 2 2c1.9.5 8.5.5 8.5.5s6.6 0 8.5-.5a2.9 2.9 0 0 0 2-2c.5-1.9.5-4.8.5-4.8s0-2.9-.5-4.8Z";
const YT_PLAY = "M9.8 15.1V8.9l5.4 3.1-5.4 3.1Z";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function YouTubeMark({ uid, mono, ...p }: IconProps) {
  return mono ? (
    // One shape with the play button cut out, so it works on any background
    <svg {...svg(p)}>
      <path d={YT_BODY + YT_PLAY} fill="currentColor" fillRule="evenodd" />
    </svg>
  ) : (
    <svg {...svg(p)}>
      <path d={YT_BODY} fill="#FF0000" />
      <path d={YT_PLAY} fill="#fff" />
    </svg>
  );
}

export function FacebookMark({ uid, mono, ...p }: IconProps) {
  return (
    <svg {...svg(p)}>
      <defs>
        <clipPath id={`${uid}-fb`}>
          <circle cx="12" cy="12" r="12" />
        </clipPath>
      </defs>
      <circle cx="12" cy="12" r="12" fill={mono ? "currentColor" : "#0866FF"} />
      <path
        clipPath={`url(#${uid}-fb)`}
        fill="#fff"
        d="M10.1 24V14.4H7.6v-3h2.5V9.5c0-2.7 1.6-4.2 4-4.2 1.2 0 2.2.1 2.5.1v2.8h-1.6c-1.3 0-1.6.6-1.6 1.6v1.6h3.1l-.4 3h-2.7V24h-3.3Z"
      />
    </svg>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function LinkedInMark({ uid, mono, ...p }: IconProps) {
  return (
    <svg {...svg(p)}>
      <rect width="24" height="24" rx="3.4" fill={mono ? "currentColor" : "#0A66C2"} />
      <g fill="#fff">
        <circle cx="6.1" cy="6.3" r="1.85" />
        <rect x="4.5" y="9.3" width="3.2" height="10.4" />
        <path d="M10.1 9.3h3.05v1.45h.05c.43-.8 1.46-1.65 3.02-1.65 3.22 0 3.82 2.12 3.82 4.88v5.72h-3.18v-5.05c0-1.25-.02-2.86-1.74-2.86-1.75 0-2.02 1.36-2.02 2.77v5.14H10.1V9.3Z" />
      </g>
    </svg>
  );
}

const marks: Record<SocialLabel, (p: IconProps) => ReactElement> = {
  Instagram: InstagramMark,
  YouTube: YouTubeMark,
  Facebook: FacebookMark,
  LinkedIn: LinkedInMark,
};

/** Text read out by screen readers and shown on hover, e.g. "Studio.B Architects on Instagram". */
const who = (person?: boolean) => (person ? site.founder.name : site.name);

/**
 * The studio's social profiles as brand icons in round tiles. `uid` keeps the SVG gradient ids
 * unique when the list appears twice on a page (Contact section and footer).
 */
export default function SocialLinks({ uid, size = "md", className }: { uid: string; size?: "md" | "sm"; className?: string }) {
  const links = site.socials.filter((s) => s.url);
  return (
    <ul className={`${styles.list} ${styles[size]} ${className ?? ""}`} aria-label="Social media">
      {links.map(({ label, url, person }) => {
        const Mark = marks[label];
        const name = `${who(person)} on ${label}`;
        return (
          <li key={label}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.tile} ${styles[label.toLowerCase()]}`}
              aria-label={`${name} (opens in a new tab)`}
              title={name}
            >
              <Mark uid={`${uid}-${label.toLowerCase()}`} className={styles.icon} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
