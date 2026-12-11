import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { IconMail, IconPhone, IconPin } from "@/components/icons";
import SocialLinks from "@/components/SocialLinks";
import { site, telHref } from "@/lib/site";
import { CallButton, WhatsAppButton } from "@/components/ContactButtons";
import styles from "./Contact.module.css";


/** Design PDF page 6. Used on the home page (h2) and on /contact (h1). */
export default function Contact({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const onPage = headingLevel === 1;
  return (
    <section id="contact" className={onPage ? undefined : styles.home} aria-labelledby="contact-title">
      <div className={`container ${styles.wrap}`}>
        <Reveal className={styles.copy}>
          <Heading id="contact-title" className={styles.title}>
            Contact us
          </Heading>
          <p className={`body ${styles.intro}`}>
            Understand the important factors that influence your construction and interior-design budget before you
            begin.
          </p>

          <ul className={styles.list}>
            <li>
              <span className={styles.circle}>
                <IconMail width={22} height={22} />
              </span>
              {/* <wbr> lets the long address wrap at the "@" on narrow phones */}
              <a href={`mailto:${site.email}`}>
                {site.email.split("@")[0]}
                <wbr />@{site.email.split("@")[1]}
              </a>
            </li>
            <li>
              <span className={styles.circle}>
                <IconPhone width={22} height={22} />
              </span>
              <span>
                {site.phones.map((p, i) => (
                  <span key={p}>
                    {i > 0 && " / "}
                    <a href={telHref(p)}>{p}</a>
                  </span>
                ))}
              </span>
            </li>
            <li>
              <span className={styles.circle}>
                <IconPin width={22} height={22} />
              </span>
              <address>
                {site.address.street},
                <br />
                {site.address.city}, {site.address.postalCode}
              </address>
            </li>
          </ul>

          <div className={styles.quick}>
            <WhatsAppButton
              label="WhatsApp us"
              text="Hello Studio.B Architects, I'd like to discuss a project."
              className={styles.quickBtn}
            />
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
