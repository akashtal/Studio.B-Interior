import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { SketchHouse, SketchPavilion } from "@/components/Sketch";
import MapCard from "@/components/MapCard";
import { IconArrowRight, IconMail, IconPhone, IconPin, IconWhatsApp } from "@/components/icons";
import SocialLinks from "@/components/SocialLinks";
import { CallButton, WhatsAppButton } from "@/components/ContactButtons";
import { site, telHref } from "@/lib/site";
import { waHref } from "@/lib/links";
import styles from "./Contact.module.css";

const WA_TEXT = "Hello Studio.B Architects, I'd like to discuss a project.";

/** "9892867047" → "+91 98928 67047" */
const formatPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

/** The email, allowed to wrap at the "@" on narrow phones. */
function Email() {
  const [user, domain] = site.email.split("@");
  return (
    <a href={`mailto:${site.email}`} className={styles.value}>
      {user}
      <wbr />@{domain}
    </a>
  );
}

function Phones() {
  return (
    <span className={styles.phones}>
      {site.phones.map((p) => (
        <a key={p} href={telHref(p)} className={styles.value}>
          {formatPhone(p)}
        </a>
      ))}
    </span>
  );
}

function Address() {
  return (
    <address className={styles.address}>
      {site.address.street},
      <br />
      {site.address.city}, {site.address.region} {site.address.postalCode}
    </address>
  );
}

/** Home page: a compact version that ends with the enquiry form. */
function ContactHome() {
  return (
    <section id="contact" className={styles.home} aria-labelledby="contact-title">
      <div className={`container ${styles.homeWrap}`}>
        <Reveal className={styles.homeCopy}>
          <p className={`label ${styles.eyebrow}`}>
            (Contact) <span className={styles.eyebrowRule} aria-hidden="true" />
          </p>
          <h2 id="contact-title" className={styles.title}>
            Let’s talk about <em>your space.</em>
          </h2>
          <p className={`body ${styles.intro}`}>
            A new home, an interior, a renovation or a larger building in Northeast India: tell us what you have in
            mind and where.
          </p>

          <ul className={styles.rows}>
            <li>
              <span className={styles.icon} aria-hidden="true">
                <IconPhone width={20} height={20} />
              </span>
              <span className={styles.rowText}>
                <span className="label label-sm muted">Call us</span>
                <Phones />
              </span>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                <IconMail width={20} height={20} />
              </span>
              <span className={styles.rowText}>
                <span className="label label-sm muted">Write to us</span>
                <Email />
              </span>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                <IconPin width={20} height={20} />
              </span>
              <span className={styles.rowText}>
                <span className="label label-sm muted">Visit the studio</span>
                <Address />
                <a className={styles.mapLink} href={site.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Open in Google Maps <span aria-hidden="true">↗</span>
                </a>
              </span>
            </li>
          </ul>

          <div className={styles.quick}>
            <WhatsAppButton label="Chat on WhatsApp" text={WA_TEXT} className={styles.quickBtn} />
            <CallButton label="Call now" className={styles.quickBtn} />
          </div>
          <SocialLinks uid="contact" className={styles.socials} />
        </Reveal>

        <Reveal id="project-form" className={styles.formCol} delay={0.12}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}

// Explore row on /contact: the six services, drawn as in the design reference.
const exploreIcon = { width: 34, height: 34, viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const explore = [
  {
    title: "Architecture & Planning",
    icon: (
      <svg {...exploreIcon}>
        <path d="M4 28h24M7 28V13h7v15M14 28V6h8v22M22 28V16h5v12M9.5 17h2M9.5 21h2M17 10h2M17 14h2M17 18h2M17 22h2M24 20h1M24 24h1" />
      </svg>
    ),
  },
  {
    title: "Interior Design",
    icon: (
      <svg {...exploreIcon}>
        <path d="M8 15v-4a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4M5 16a2.5 2.5 0 0 1 5 0v3h12v-3a2.5 2.5 0 0 1 5 0v7H5v-7ZM8 23v3M24 23v3" />
      </svg>
    ),
  },
  {
    title: "Renovation & Remodelling",
    icon: (
      <svg {...exploreIcon}>
        <path d="M25.5 12.5A10 10 0 0 0 7 10M6.5 19.5A10 10 0 0 0 25 22M7 4.5V10h5.5M25 27.5V22h-5.5" />
      </svg>
    ),
  },
  {
    title: "Building Permission",
    icon: (
      <svg {...exploreIcon}>
        <path d="M23 15V8l-5-5H8a2 2 0 0 0-2 2v22a2 2 0 0 0 2 2h9M18 3v5h5M10 12h8M10 16h8M10 20h4M18.5 24.5l2.5 2.5 5-5" />
      </svg>
    ),
  },
  {
    title: "Landscape Design",
    icon: (
      <svg {...exploreIcon}>
        <path d="M6 27C6 15 13 6 27 5c0 13-7 21-17 21M6 27l12-12" />
      </svg>
    ),
  },
  {
    title: "Project Consultancy",
    icon: (
      <svg {...exploreIcon}>
        <path d="M16 4 4 10l12 6 12-6-12-6ZM4 16l12 6 12-6M4 22l12 6 12-6" />
      </svg>
    ),
  },
];

/** /contact: the full page, following the client's design reference. */
function ContactPage() {
  return (
    <section id="contact" className={styles.page} aria-labelledby="contact-title">
      <div className={`container ${styles.pageInner}`}>
        <Reveal className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>
              Contact <span className={styles.kickerRule} aria-hidden="true" />
            </p>
            <h1 id="contact-title" className={styles.heroTitle}>
              Get in touch
            </h1>
            <p className={styles.heroIntro}>
              We’d love to hear about your project — whether it’s a new home, a renovation, or a larger development in
              Northeast India.
            </p>
          </div>
          <SketchHouse className={styles.heroSketch} />
        </Reveal>

        <div className={styles.details}>
          <Reveal as="ul" className={styles.list} delay={0.1}>
            <li className={styles.item}>
              <span className={styles.badge} aria-hidden="true">
                <IconPhone width={26} height={26} />
              </span>
              <span className={styles.itemBody}>
                <span className={styles.itemLabel}>Call us</span>
                {site.phones.map((p) => (
                  <a key={p} href={telHref(p)} className={styles.itemValue}>
                    {formatPhone(p)}
                  </a>
                ))}
              </span>
            </li>
            <li className={styles.item}>
              <span className={styles.badge} aria-hidden="true">
                <IconMail width={26} height={26} />
              </span>
              <span className={styles.itemBody}>
                <span className={styles.itemLabel}>Write to us</span>
                <a href={`mailto:${site.email}`} className={`${styles.itemValue} ${styles.itemEmail}`}>
                  {site.email.split("@")[0]}
                  <wbr />@{site.email.split("@")[1]}
                </a>
              </span>
            </li>
            <li className={`${styles.item} ${styles.itemWa}`}>
              <span className={styles.badge} aria-hidden="true">
                <IconWhatsApp width={28} height={28} />
              </span>
              <a className={styles.waPill} href={waHref(WA_TEXT)} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp <IconArrowRight width={18} height={11} />
              </a>
            </li>
          </Reveal>

          <Reveal className={styles.visit} delay={0.18}>
            <div className={styles.visitText}>
              <h2 className={styles.visitTitle}>
                <IconPin width={28} height={28} aria-hidden="true" /> Visit our studio
              </h2>
              <address className={styles.visitAddress}>
                <span>{site.address.street},</span>
                <span>
                  {site.address.city}, {site.address.region} {site.address.postalCode}
                </span>
              </address>
            </div>
            <MapCard className={styles.visitMap} />
          </Reveal>
        </div>

        <Reveal className={styles.explore} delay={0.1}>
          <p className={styles.kicker}>
            Explore <span className={styles.kickerRule} aria-hidden="true" />
          </p>
          <ul className={styles.exploreList}>
            {explore.map((s) => (
              <li key={s.title}>
                <Link href="/#services" className={styles.exploreItem}>
                  {s.icon}
                  <span>{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className={styles.enquiry}>
          <Reveal className={styles.enquiryCopy}>
            <p className={styles.kicker}>
              Enquiry <span className={styles.kickerRule} aria-hidden="true" />
            </p>
            <h2 className={styles.enquiryTitle}>Tell us about your project</h2>
            <p className={styles.enquiryText}>
              Share a few details — the type of project, where it is and a rough budget — and we’ll get back to you
              to talk it through.
            </p>
          </Reveal>
          <Reveal id="project-form" className={styles.formCol} delay={0.12}>
            <ContactForm />
          </Reveal>
        </div>
      </div>

      <Reveal className={styles.pavilion}>
        <SketchPavilion />
      </Reveal>
    </section>
  );
}

/** Contact section: the home-page version (h2) or the full /contact page (h1). */
export default function Contact({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  return headingLevel === 1 ? <ContactPage /> : <ContactHome />;
}
