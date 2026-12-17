import FeeCalculator from "@/components/FeeCalculator";
import Reveal from "@/components/Reveal";
import { getFeeConfig } from "@/lib/fees";
import styles from "./CostGuide.module.css";

/**
 * Cost calculator. Prices come from .env (see src/lib/fees.ts).
 * `top`: shown first on a project page, so it sits under the header with less space around it.
 */
export default function CostGuide({ top = false }: { top?: boolean }) {
  const config = getFeeConfig();

  return (
    <section id="cost-guide" className={`${styles.section} ${top ? styles.top : ""}`} aria-labelledby="cost-title">
      <div className="container">
        <Reveal className={styles.head}>
          <p className="label muted">(Cost guide)</p>
          <h2 id="cost-title" className="display">
            Get an approximate <em className={styles.em}>cost</em> for your project.
          </h2>
          <span className={`rule ${styles.rule}`} aria-hidden="true" />
          <p className={`body ${styles.intro}`}>
            Explore a ballpark estimate for the construction or interior work of your space. Select the type, enter the
            area and get a quick estimate. Design fees, approvals and other professional charges are separate.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <FeeCalculator config={config} />
        </Reveal>
      </div>
    </section>
  );
}
