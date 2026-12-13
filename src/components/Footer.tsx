import Link from "next/link";
import { nav, site, telHref } from "@/lib/site";
import { waHref } from "@/lib/links";
import LogoMark from "./Logo";
import SocialLinks from "./SocialLinks";
import styles from "./Footer.module.css";

/** The PDF has no footer; this one uses the reference site's type and colours. */
export default function Footer() {
  const year = 2026;
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div>
          <LogoMark size={64} className={styles.logo} alt={`${site.name} logo`} />
          <p className={styles.mark}>{site.wordmark}</p>
          <p className={`body-sm ${styles.blurb}`}>
            Architecture · Interiors · Build · Advisory — across Northeast India.
          </p>
          <SocialLinks uid="footer" size="sm" className={styles.socials} />
        </div>
        <address className={styles.col}>
          <span className="label label-sm muted">(Studio)</span>
          <span className="body-sm">
            {site.address.street},
            <br />
            {site.address.city}, {site.address.region} {site.address.postalCode}
          </span>
          <a
            className={styles.mapLink}
            href={site.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Studio.B Architects location in Google Maps"
          >
            <iframe
              className={styles.map}
              title="Studio.B Architects location"
              src="https://www.google.com/maps?q=Studio.B%20Architects%2C%20Pankaj%20Nagar%2C%20Bhetapara%2C%20Guwahati%2C%20Assam%20781029&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              tabIndex={-1}
              aria-hidden="true"
            />
            <span className={styles.mapLabel}>View on Google Maps ↗</span>
          </a>
        </address>
        <div className={styles.col}>
          <span className="label label-sm muted">(Contact)</span>
          <a className="body-sm" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          {site.phones.map((p) => (
            <a key={p} className="body-sm" href={telHref(p)}>
              +91 {p}
            </a>
          ))}
          <a
            className={`body-sm ${styles.wa}`}
            href={waHref("Hello Studio.B Architects, I'd like to discuss a project.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat on WhatsApp ↗
          </a>
        </div>
        <nav className={styles.col} aria-label="Footer">
          <span className="label label-sm muted">(Explore)</span>
          {[...nav, { label: "Contact", href: "/contact" }].map((n) => (
            <Link key={n.label} href={n.href} className="body-sm">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className={`container ${styles.bottom}`}>
        <p className="label label-sm muted">
          © {year} {site.name} · {site.address.city}, {site.address.region}
        </p>
        <a href="#top" className="label label-sm">
          (Back to top)
        </a>
      </div>
    </footer>
  );
}
