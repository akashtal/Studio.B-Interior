import FeeCalculator from "@/components/FeeCalculator";
import Reveal from "@/components/Reveal";
import { getFeeConfig } from "@/lib/fees";
import styles from "./CostGuide.module.css";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Interior design fee calculator with supporting notes. Prices come from .env (see src/lib/fees.ts). */
export default function CostGuide() {
  const config = getFeeConfig();

  return (
    <section id="cost-guide" className={styles.section} aria-labelledby="cost-title">
      <div className="container">
        <Reveal className={styles.head}>
          <p className="label muted">(Cost guide)</p>
          <h2 id="cost-title" className="display">
            What will your interior
            <br />
            design <em className={styles.em}>cost?</em>
          </h2>
          <span className={`rule ${styles.rule}`} aria-hidden="true" />
          <p className={`body ${styles.intro}`}>
            Our design fee is based on the size and type of space. Pick what you’re planning, enter the area and get an
            instant estimate.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <FeeCalculator config={config} />
        </Reveal>

    
      </div>
    </section>
  );
}
