import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { allProjectsHref, categories, categoryHref, categoryImage, projectInCategoryHref, projectsIn, type Category, type Project } from "@/lib/projects";
import styles from "./CategoryGrid.module.css";

/** Home page "Explore Our Work": one photo card per category, each opening the first project in
    that category (its photos in that category; "Next" moves on through the category's projects),
    then "All", which opens the list of every project (/projects/all). A category with no projects yet opens its
    own page, which says so. Each photo is 3:2, the card's own shape, so it is shown whole. */
export default function CategoryGrid({ projects }: { projects: Project[] }) {
  const cards: { key: Category | "All"; href: string }[] = [
    ...categories.map((c) => {
      const first = projectsIn(projects, c)[0];
      return { key: c, href: first ? projectInCategoryHref(c, first.slug) : categoryHref(c) };
    }),
    // Last: every project together, on the all-projects list page
    { key: "All", href: allProjectsHref },
  ];
  return (
    <ul className={styles.grid}>
      {cards.map(({ key, href }, i) => (
        <Reveal as="li" key={key} className={styles.item} delay={(i % 4) * 0.07}>
          <Link href={href} className={styles.card}>
            <Image
              src={categoryImage[key].src}
              alt={categoryImage[key].alt}
              fill
              sizes="(max-width: 809px) 50vw, (max-width: 1440px) 25vw, 340px"
              className={styles.pic}
            />
            <span className={styles.label}>{key}</span>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
