import Image from "next/image";
import Link from "next/link";
import { IconApproved, IconChair, IconChat, IconHome, IconHammerRoof, IconLeaf } from "../icons";
import styles from "./Services.module.css";
import Reveal from "@/components/Reveal";

export const services = [
  { title: "Architecture & Planning", text: "Plan better with thoughtful design solutions.", Icon: IconHome },
  { title: "Interior Design", text: "Create spaces that feel like you.", Icon: IconChair },
  { title: "Renovation & Remodelling", text: "Give new life to your existing spaces.", Icon: IconHammerRoof },
  { title: "Permission", text: "Handle legal guidelines and secure project approval.", Icon: IconApproved },
  { title: "Landscape Design", text: "Blend nature beautifully with your built environment.", Icon: IconLeaf },
  { title: "Project Consultation", text: "Get expert advice before you begin.", Icon: IconChat },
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
        <Reveal className={styles.sketch} delay={0.12}>
          <Image
            src="/images/architecture-sketch.jpg"
            alt=""
            width={1074}
            height={551}
            sizes="(max-width: 809px) 100vw, 40vw"
          />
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
