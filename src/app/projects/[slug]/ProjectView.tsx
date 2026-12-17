import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectGallery from "@/components/ProjectGallery";
import CostGuide from "@/components/sections/CostGuide";
import Reveal from "@/components/Reveal";
import { getProject, liveContent } from "@/lib/content";
import {
  allProjectsHref,
  paragraphs,
  projectCategories,
  projectInCategoryHref,
  projectPhotos,
  type Category,
  type Project,
} from "@/lib/projects";
import { breadcrumbs, site } from "@/lib/site";
import styles from "./project.module.css";

// A project's page. Shown two ways:
//   /projects/<slug>                         every photo; previous / next go through all projects
//   /projects/category/<category>/<slug>     only that category's photos; previous / next go through
//                                            the category, then on into the next one (opened from the
//                                            home page category cards)

const summary = (p: Project) =>
  paragraphs(p.description)[0]?.slice(0, 160) ??
  `${p.title}: a ${p.category.toLowerCase()} project by ${site.name} in ${p.location}.`;

export async function projectMetadata(slug: string, category?: Category): Promise<Metadata> {
  await liveContent();
  const found = await getProject(slug, category);
  if (!found) return { title: "Project not found" };
  const { project: p } = found;
  const shown = category ?? p.category;
  return {
    title: `${p.title} — ${shown} project in ${p.location}`,
    description: summary(p),
    // One address per project for search engines: the category view is the same project.
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.title, description: summary(p), images: [{ url: p.image, alt: p.alt }] },
  };
}

/** Old local uploads (/media/...) are served as-is; everything else goes through image optimisation. */
const raw = (src: string) => src.startsWith("/media/");

export default async function ProjectView({ slug, category }: { slug: string; category?: Category }) {
  await liveContent();
  const found = await getProject(slug, category);
  if (!found) notFound();
  const { project: p, prev, next, total } = found;
  const text = paragraphs(p.description);
  const facts = [
    { label: "Location", value: p.location },
    { label: "Year", value: p.year },
    { label: "Size", value: p.area },
    { label: "Scope", value: p.scope },
  ].filter((f): f is { label: string; value: string } => !!f.value);

  const all = projectPhotos(p);
  const photos = category ? all.filter((ph) => ph.category === category) : all;
  const cover = photos[0];
  const cats = projectCategories(p);
  const others = category ? cats.filter((c) => c !== category) : [];
  const href = (e: { project: Project; category?: Category }) =>
    e.category ? projectInCategoryHref(e.category, e.project.slug) : `/projects/${e.project.slug}`;
  // When a neighbour is in another category, its link says which one ("Next: Healthcare →").
  const crossing = (e: { category?: Category }) => (e.category && e.category !== category ? e.category : null);

  const work = {
    "@type": "CreativeWork",
    name: p.title,
    description: summary(p),
    genre: cats,
    locationCreated: { "@type": "Place", name: p.location },
    dateCreated: p.year,
    image: all.map((ph) => (ph.src.startsWith("http") ? ph.src : `${site.url}${ph.src}`)),
    creator: { "@id": `${site.url}/#business` },
    url: `${site.url}/projects/${p.slug}`,
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      work,
      breadcrumbs([
        ["Home", "/"],
        ["Projects", "/projects"],
        [p.title, `/projects/${p.slug}`],
      ]),
    ],
  };

  return (
    <>
      <article className={`container ${styles.page}`}>
        <Reveal as="header" className={styles.head}>
          <Link href={allProjectsHref} className={`label ${styles.back}`}>
            ← All projects
          </Link>
          <p className={`label ${styles.cat}`}>{category ?? cats.join(" · ")}</p>
          <h1 className={styles.title}>{p.title}</h1>
        </Reveal>

        <dl className={styles.facts}>
          {facts.map((f) => (
            <div key={f.label} className={styles.fact}>
              <dt className={styles.factLabel}>{f.label}</dt>
              <dd className={styles.factValue}>{f.value}</dd>
            </div>
          ))}
        </dl>

        <figure className={styles.cover}>
          <Image
            src={cover.src}
            alt={cover.alt ?? `${p.title}, ${cover.category.toLowerCase()} photo 1`}
            width={cover.width}
            height={cover.height}
            sizes="(max-width: 1439px) calc(100vw - 48px), 1324px"
            preload
            unoptimized={raw(cover.src)}
          />
        </figure>

        {text.length > 0 && (
          <section className={styles.story} aria-labelledby="about-project">
            <h2 id="about-project" className={styles.storyTitle}>
              About the project
            </h2>
            <div className={styles.storyBody}>
              {text.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>
        )}

        {photos.length > 1 && (
          <section className={styles.photos} aria-labelledby="project-photos">
            <h2 id="project-photos" className={styles.photosTitle}>
              {category ? `${category} photos` : "Photos"} <span className={styles.photosCount}>({photos.length})</span>
            </h2>
            <ProjectGallery photos={photos.slice(1)} title={p.title} startAt={2} />
          </section>
        )}

        {others.length > 0 && (
          <p className={`body ${styles.also}`}>
            This project also has{" "}
            {others.map((c, i) => (
              <span key={c}>
                {i > 0 && (i === others.length - 1 ? " and " : ", ")}
                <Link href={projectInCategoryHref(c, p.slug)}>{c.toLowerCase()} photos</Link>
              </span>
            ))}
            .
          </p>
        )}

        <div className={styles.cta}>
          <p className={styles.ctaText}>Planning a space like this?</p>
          <Link href="/contact" className="btn btn-solid">
            Start your project
          </Link>
        </div>

        {total > 1 && (
          <nav className={styles.pager} aria-label="More projects">
            <Link href={href(prev)} className={styles.pagerLink}>
              <span className="label muted">← Previous{crossing(prev) && `: ${crossing(prev)}`}</span>
              <span className={styles.pagerTitle}>{prev.project.title}</span>
            </Link>
            <Link href={href(next)} className={`${styles.pagerLink} ${styles.pagerNext}`}>
              <span className="label muted">Next{crossing(next) && `: ${crossing(next)}`} →</span>
              <span className={styles.pagerTitle}>{next.project.title}</span>
            </Link>
          </nav>
        )}
      </article>
      {/* The cost calculator, after the project */}
      <CostGuide />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
