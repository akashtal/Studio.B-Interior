import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { categories, categoryHref, categoryImage, type Category } from "@/lib/projects";
import styles from "./CategoryGrid.module.css";

const cards: { key: Category | "All"; href: string }[] = [
  ...categories.map((c) => ({ key: c, href: categoryHref(c) })),
  // Last: every project together, on /projects (no category filter)
  { key: "All", href: "/projects" },
];

/** Home page "Explore Our Work": one photo card per category, each opening that category's page,
    then "All", which opens every project on /projects. Each photo is 3:2, the card's own shape,
    so it is shown whole. */
export default function CategoryGrid() {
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
