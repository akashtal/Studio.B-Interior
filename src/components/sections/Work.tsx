import Link from "next/link";
import WorkGrid from "../WorkGrid";
import CategoryGrid from "../CategoryGrid";
import { IconArrowRight } from "../icons";
import { allProjectsHref, type Project } from "@/lib/projects";
import styles from "./Work.module.css";
import Reveal from "@/components/Reveal";

/** "Explore Our Work" section (design PDF page 3 on home, page 4 on /projects). */
export default function Work({
  projects,
  headingLevel = 2,
  showViewAll = false,
  eagerImages = 0,
  byCategory = false,
  showFilters = true,
}: {
  projects: Project[];
  headingLevel?: 1 | 2;
  showViewAll?: boolean;
  /** How many cards to load straight away: set it where the grid is visible as the page opens. */
  eagerImages?: number;
  /** Home page: one card per category instead of every project. */
  byCategory?: boolean;
  /** The category tabs above the project cards. */
  showFilters?: boolean;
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

        {byCategory ? <CategoryGrid projects={projects} /> : <WorkGrid projects={projects} eagerImages={eagerImages} filters={showFilters} />}

        {showViewAll && (
          <Reveal className={styles.more}>
            <Link href={allProjectsHref} className="btn btn-solid">
              View all projects <IconArrowRight width={18} height={10} />
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
