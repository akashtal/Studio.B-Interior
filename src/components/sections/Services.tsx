import Link from "next/link";
import { IconApproved, IconChair, IconChat, IconHome, IconHammerRoof, IconLeaf } from "../icons";
import styles from "./Services.module.css";
import Reveal from "@/components/Reveal";

export const services = [
  { title: "Architecture & Planning", text: "Plan better with thoughtful design solutions.", Icon: IconHome },
  { title: "Interior Design", text: "Create spaces that feel like you.", Icon: IconChair },
  { title: "Renovation & Remodelling", text: "Give new life to your existing spaces.", Icon: IconHammerRoof },
  { title: "Building Permission", text: "Handle legal guidelines and secure project approval.", Icon: IconApproved },
  { title: "Landscape Design", text: "Blend nature beautifully with your built environment.", Icon: IconLeaf },
  { title: "Project Consultation", text: "Get expert advice before you begin.", Icon: IconChat },
];

// The four stages every project moves through (replaces the duplicate house sketch).
export const steps = [
  { title: "Consult", text: "A site visit to understand your brief, budget and timeline." },
  { title: "Design", text: "Plans, 3D views, materials and detailed drawings." },
  { title: "Approve", text: "Permissions and estimates settled before work begins." },
  { title: "Build & hand over", text: "Site supervision through to the finished, styled space." },
];

/** Design PDF page 2: "Spaces designed around you." + six services. */
export default function Services() {
  return (
    <section id="services" className={styles.section} aria-labelledby="services-title">
      <div className={`container ${styles.top}`}>
        <Reveal>
          <h2 id="services-title" className="display">
            Spaces designed
            <br />
            around you.
          </h2>
          <span className={`rule ${styles.rule}`} aria-hidden="true" />
          <p className={styles.sub}>
            Architecture, interiors and thoughtful guidance for every stage of your project.
          </p>
        </Reveal>
        <Reveal className={styles.process} delay={0.12}>
          <p className={`label label-sm ${styles.processLabel}`}>(How we work)</p>
          <ol className={styles.steps}>
            {steps.map((step, i) => (
              <li key={step.title} className={styles.stepItem}>
                <span className={styles.stepNum} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className="body-sm">{step.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <ul className={`container ${styles.list}`}>
        {services.map(({ title, text, Icon }, i) => (
          <Reveal as="li" key={title} className={styles.item} delay={(i % 3) * 0.08}>
            <span className={styles.icon}>
              <Icon width={48} height={48} />
            </span>
            <span className={styles.divider} aria-hidden="true" />
            <div>
              <h3 className={styles.title}>{title}</h3>
              <p className="body-sm">{text}</p>
            </div>
          </Reveal>
        ))}
      </ul>

      <Reveal className={`container ${styles.strip}`}>
        <span className={styles.line} aria-hidden="true" />
        <p className={styles.stripText}>Not sure where to begin?</p>
        <Link href="/contact" className="btn btn-solid">
          Talk to an architect
        </Link>
        <span className={styles.line} aria-hidden="true" />
      </Reveal>
    </section>
  );
}
