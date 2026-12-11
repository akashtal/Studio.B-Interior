import Link from "next/link";
import WorkGrid from "../WorkGrid";
import { IconArrowRight } from "../icons";
import type { Project } from "@/lib/projects";
import styles from "./Work.module.css";
import Reveal from "@/components/Reveal";

/** "Explore Our Work" section (design PDF page 3 on home, page 4 on /projects). */
export default function Work({
  projects,
  headingLevel = 2,
  showViewAll = false,
  eagerImages = 0,
}: {
  projects: Project[];
  headingLevel?: 1 | 2;
  showViewAll?: boolean;
  /** How many cards to load straight away: set it where the grid is visible as the page opens. */
  eagerImages?: number;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section id="projects" className={styles.section} aria-labelledby="work-title">
      <div className="container">
        <Reveal as="header" className={styles.head}>
          <Heading id="work-title" className={styles.title}>
            Explore Our Work
          </Heading>
          <p className={`body ${styles.sub}`}>
            Architecture and interior projects designed around people’s needs, the site, functionality and
            long-term value.
          </p>
        </Reveal>

        <WorkGrid projects={projects} eagerImages={eagerImages} />

        {showViewAll && (
          <Reveal className={styles.more}>
            <Link href="/projects" className="btn btn-solid">
              View all projects <IconArrowRight width={18} height={10} />
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
