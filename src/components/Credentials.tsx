import { Fragment } from "react";
import Reveal from "@/components/Reveal";
import { site } from "@/lib/site";
import styles from "./Credentials.module.css";

/** Credentials strip: projects, years, COA registration, complimentary first visit. Home (under the hero) and /about. */
export default function Credentials({ placement }: { placement: "home" | "about" }) {
  return (
    <div className={`container ${styles[placement]}`}>
      <Reveal as="dl" className={styles.card} aria-label="Studio.B Architects at a glance">
        <div className={styles.item}>
          <dt className={styles.value}>{site.stats.projects}</dt>
          <dd className={styles.caption}>projects completed</dd>
        </div>
        <div className={styles.item}>
          <dt className={styles.value}>{site.stats.years} yrs</dt>
          <dd className={styles.caption}>of practice</dd>
        </div>
        <div className={`${styles.item} ${styles.coa}`}>
          {/* <wbr> after each slash: the number can only break there, never mid-figure */}
          <dt className={styles.value}>
            {site.coaRegistration.split("/").map((part, i, all) => (
              <Fragment key={i}>
                {part}
                {i < all.length - 1 && (
                  <>
                    /<wbr />
                  </>
                )}
              </Fragment>
            ))}
          </dt>
          <dd className={styles.caption}>COA registered architect</dd>
        </div>
        <div className={`${styles.item} ${styles.word}`}>
          <dt className={styles.value}>Complimentary</dt>
          <dd className={`${styles.caption} ${styles.note}`}>first site visit in Guwahati</dd>
        </div>
      </Reveal>
    </div>
  );
}
