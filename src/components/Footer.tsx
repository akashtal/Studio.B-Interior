import type React from "react";
import Link from "next/link";
import { nav, site, telHref } from "@/lib/site";
import { waHref } from "@/lib/links";
import LogoMark from "./Logo";
import MapCard from "./MapCard";
import Reveal from "./Reveal";
import SocialLinks from "./SocialLinks";
import { StreetElevation } from "./Elevation";
import { IconMail, IconPhone, IconWhatsApp } from "./icons";
import { services } from "./sections/Services";
import styles from "./Footer.module.css";

/** "9892867047" → "+91 98928 67047" */
const formatPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

export default function Footer() {
  const year = 2026;
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.brand}>
          <Link href="/" className={styles.brandLink} aria-label={`${site.name}, home`}>
            <LogoMark size={56} className={styles.logo} alt="" />
            <span className={styles.mark}>
              STUDIO.B
              <span>ARCHITECTS</span>
            </span>
          </Link>
          <p className={`body-sm ${styles.blurb}`}>{site.tagline} Architecture and interiors across Northeast India.</p>
          <ul className={styles.serviceList}>
            {services.map((s) => (
              <li key={s.title}>
                <Link href="/#services">{s.title}</Link>
              </li>
            ))}
          </ul>
          <SocialLinks uid="footer" size="sm" className={styles.socials} />
        </div>

        <div className={styles.col}>
          <h2 className={`label label-sm ${styles.colLabel}`}>(Get in touch)</h2>
          <ul className={styles.contact}>
            {site.phones.map((p) => (
              <li key={p}>
                <IconPhone width={16} height={16} aria-hidden="true" />
                <a href={telHref(p)}>{formatPhone(p)}</a>
              </li>
            ))}
            {site.emails.map((email) => (
              <li key={email}>
                <IconMail width={16} height={16} aria-hidden="true" />
                <a href={`mailto:${email}`} className={styles.email}>
                  {email.split("@")[0]}
                  <wbr />@{email.split("@")[1]}
                </a>
              </li>
            ))}
            <li className={styles.wa}>
              <IconWhatsApp width={16} height={16} aria-hidden="true" />
              <a
                href={waHref("Hello Studio.B Architects, I'd like to discuss a project.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat on WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
          <Link href="/contact" className={`btn ${styles.cta}`}>
            Start your project
          </Link>
        </div>

        <div className={styles.col}>
          <h2 className={`label label-sm ${styles.colLabel}`}>(Studio)</h2>
          <address className={`body-sm ${styles.address}`}>
            {site.addressLines[0]}
            <br />
            {site.addressLines[1]}
          </address>
          <MapCard compact className={styles.map} />
        </div>

        <nav className={styles.col} aria-label="Footer">
          <h2 className={`label label-sm ${styles.colLabel}`}>(Explore)</h2>
          <ul className={styles.nav}>
            {[...nav, { label: "Contact", href: "/contact" }].map((n) => (
              <li key={n.label}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Reveal className={`container ${styles.art}`}>
        <StreetElevation />
      </Reveal>

      <div className={`container ${styles.bottom}`}>
        <p className="label label-sm muted">
          © {year} {site.name} · {site.address.city}, {site.address.region}
        </p>
        <a href="#top" className={`label label-sm ${styles.toTop}`}>
          Back to top
          <span className={styles.toTopIcon} aria-hidden="true">
            <svg viewBox="0 0 12 14" width="12" height="14" fill="none" stroke="currentColor" strokeWidth="1.3">
              <path d="M6 13V1M1 6l5-5 5 5" />
            </svg>
          </span>
        </a>
      </div>
    </footer>
  );
}

// Line glyphs for the slim footer's outlined social circles.
const glyphs: Record<string, React.ReactElement> = {
  Instagram: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  ),
  YouTube: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z"
      />
    </svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M13.4 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.5V13h2.7v8h3.2Z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor">
      <circle cx="5.2" cy="5.4" r="2" />
      <rect x="3.4" y="9" width="3.6" height="11.5" />
      <path d="M9.6 9h3.4v1.6c.5-.9 1.7-1.85 3.4-1.85 3.6 0 4.2 2.35 4.2 5.4v6.35h-3.55v-5.6c0-1.4 0-3.2-1.95-3.2s-2.25 1.5-2.25 3.1v5.7H9.6V9Z" />
    </svg>
  ),
};

/** /contact: the slim footer of the design reference (the page above already holds the contact details). */
export function ContactFooter() {
  return (
    <footer className={styles.slim} data-slim-footer="">
      <div className={`container ${styles.slimTop}`}>
        <Link href="/" className={styles.slimMark} aria-label={`${site.name}, home`}>
          STUDIO.B
          <span>ARCHITECTS</span>
        </Link>
        <div className={styles.slimInfo}>
          <ul className={styles.slimServices}>
            {services.map((s) => (
              <li key={s.title}>
                <Link href="/#services">{s.title === "Project Consultation" ? "Project Consultancy" : s.title}</Link>
              </li>
            ))}
          </ul>
          <p className={styles.slimPlace}>
            {site.address.city}, {site.address.region}
          </p>
        </div>
      </div>
      <div className={`container ${styles.slimBottom}`}>
        <ul className={styles.slimSocial} aria-label="Social media">
          {site.socials
            .filter((s) => s.url && glyphs[s.label])
            .map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`}>
                  {glyphs[s.label]}
                </a>
              </li>
            ))}
        </ul>
        <a href="#top" className={styles.slimTop2}>
          Back to top
          <span className={styles.toTopIcon} aria-hidden="true">
            <svg viewBox="0 0 12 14" width="12" height="14" fill="none" stroke="currentColor" strokeWidth="1.3">
              <path d="M6 13V1M1 6l5-5 5 5" />
            </svg>
          </span>
        </a>
      </div>
      <p className={`container ${styles.slimCopy}`}>
        © 2026 {site.name}
      </p>
    </footer>
  );
}
