import Image from "next/image";
import Link from "next/link";
import {
  IconAdvisory,
  IconArrowUpRight,
  IconCommercial,
  IconHome,
  IconHospitality,
  IconQuestion,
  IconRenovate,
} from "../icons";
import styles from "./Intro.module.css";
import Reveal from "@/components/Reveal";

const plans = [
  { label: "Build a home", type: "build-home", Icon: IconHome },
  { label: "Renovate a home", type: "renovate-home", Icon: IconRenovate },
  { label: "Build commercial", type: "commercial", Icon: IconCommercial },
  { label: "Create hospitality", type: "hospitality", Icon: IconHospitality },
  { label: "Property advisory", type: "advisory", Icon: IconAdvisory },
  { label: "I'm not sure where to start", type: "not-sure", Icon: IconQuestion },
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
          <p className={styles.pillars}>Architecture · Interiors · Build · Advisory</p>
          <p className={`body ${styles.lead}`}>
            One trusted team to help you plan, design and build better spaces across Northeast India.
          </p>
          <div className={styles.actions}>
            <Link href="/contact" className="btn btn-solid">
              Start your project
            </Link>
            <Link href="/contact" className="btn">
              Talk to an architect <IconArrowUpRight width={12} height={12} />
            </Link>
          </div>
        </Reveal>
        <Reveal className={styles.sketch} delay={0.12}>
          <Image
            src="/images/architecture-sketch.jpg"
            alt="Pencil sketch of a contemporary two-storey house"
            width={1074}
            height={551}
            sizes="(max-width: 809px) 100vw, 45vw"
          />
        </Reveal>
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
                <span className={styles.tileIcon}>
                  <Icon width={56} height={56} />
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
