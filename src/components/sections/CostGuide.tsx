import FeeCalculator from "@/components/FeeCalculator";
import Reveal from "@/components/Reveal";
import { getFeeConfig } from "@/lib/fees";
import styles from "./CostGuide.module.css";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Interior design fee calculator with supporting notes. Prices come from .env (see src/lib/fees.ts). */
export default function CostGuide() {
  const config = getFeeConfig();
  const lowest = Math.min(...Object.values(config.spaces).map((s) => s.rate));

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
            instant estimate. Fees start from {inr.format(lowest)} per sq ft.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <FeeCalculator config={config} />
        </Reveal>

        <div className={styles.notes}>
          <Reveal className={styles.note}>
            <h3 className={styles.noteTitle}>
              <span>(i)</span> How it’s calculated
            </h3>
            <p className="body-sm">
              Area in square feet × the rate for that type of space, adjusted for the design package and the project
              location. Some services have a fixed price, and small projects have a minimum fee of{" "}
              {inr.format(config.minimum)}.
            </p>
          </Reveal>
          <Reveal className={styles.note} delay={0.08}>
            <h3 className={styles.noteTitle}>
              <span>(ii)</span> What’s included
            </h3>
            <ul className={`body-sm ${styles.list}`}>
              <li>Site measurement and design brief</li>
              <li>Space planning and furniture layouts</li>
              <li>Material, finish and colour selection</li>
              <li>3D views and working drawings (Complete &amp; Turnkey)</li>
              <li>Site supervision until handover (Turnkey)</li>
            </ul>
          </Reveal>
          <Reveal className={styles.note} delay={0.16}>
            <h3 className={styles.noteTitle}>
              <span>(iii)</span> Good to know
            </h3>
            <ul className={`body-sm ${styles.list}`}>
              <li>This is our design fee, not the cost of building or furnishing.</li>
              <li>Materials, furniture, civil and electrical work are quoted separately.</li>
              <li>{config.gstPercent > 0 ? `GST at ${config.gstPercent}% is included in the estimate.` : "Taxes are extra where applicable."}</li>
              <li>Your exact fee is confirmed after a free first site visit in Guwahati.</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
