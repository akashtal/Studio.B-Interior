import Link from "next/link";
import { IconArrowUpRight } from "../icons";
import { PlanAdvisory, PlanCommercial, PlanHome, PlanHospitality, PlanRenovate, PlanUnsure } from "../PlanIcons";
import styles from "./Intro.module.css";
import Reveal from "@/components/Reveal";
import HouseBuild from "@/components/HouseBuild";

const plans = [
  { label: "Design a home", type: "build-home", Icon: PlanHome },
  { label: "Renovate a home", type: "renovate-home", Icon: PlanRenovate },
  { label: "Design commercial", type: "commercial", Icon: PlanCommercial },
  { label: "Create hospitality", type: "hospitality", Icon: PlanHospitality },
  { label: "Property advisory", type: "advisory", Icon: PlanAdvisory },
  { label: "I'm not sure where to start", type: "not-sure", Icon: PlanUnsure },
];

/** Design PDF page 1: intro + "What are you planning?" */
export default function Intro() {
  return (
    <section className={styles.section} aria-labelledby="intro-title">
      <div className={`container ${styles.grid}`}>
        <Reveal className={styles.copy}>
          <h2 id="intro-title" className="display">
            From the first idea
            <br />
            to the final space.
          </h2>
          <span className={`rule ${styles.rule}`} aria-hidden="true" />
          <p className={styles.pillars}>Architecture · Interiors · Landscape · Vastu</p>
          <p className={`body ${styles.lead}`}>
            One trusted team to help you plan, design and build better spaces across Northeast India.
          </p>
          <div className={styles.actions}>
            {/* Scrolls down to "Spaces designed around you." (Services section, id="services") */}
            <a href="#services" className="btn btn-solid">
              Start your project
            </a>
            <Link href="/contact" className="btn">
              Talk to an architect <IconArrowUpRight width={12} height={12} />
            </Link>
          </div>
        </Reveal>
        <div className={styles.house}>
          <HouseBuild />
        </div>
      </div>

      <div className="container">
        <Reveal className={styles.planHead}>
          <h2 className="h2">What are you planning?</h2>
          <span className={`rule ${styles.ruleShort}`} aria-hidden="true" />
        </Reveal>
        <ul className={styles.tiles}>
          {plans.map(({ label, type, Icon }, i) => (
            <Reveal as="li" key={type} delay={i * 0.06}>
              <Link href={`/contact?type=${type}`} className={styles.tile}>
                <span className={styles.tileIcon} aria-hidden="true">
                  <span className={styles.medal}>
                    <Icon width={62} height={62} />
                  </span>
                </span>
                <span className={`label ${styles.tileLabel}`}>{label}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
