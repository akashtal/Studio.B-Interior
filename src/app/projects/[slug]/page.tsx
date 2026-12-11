import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import ProjectGallery from "@/components/ProjectGallery";
import Reveal from "@/components/Reveal";
import { getProject, getProjects } from "@/lib/content";
import { paragraphs, type Project } from "@/lib/projects";
import { site } from "@/lib/site";
import styles from "./project.module.css";

// Projects that exist at build time are prerendered; projects added later in the admin panel are
// rendered on their first visit and then cached (same pattern as the blog).
export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

const summary = (p: Project) =>
  paragraphs(p.description)[0]?.slice(0, 160) ??
  `${p.title}: a ${p.category.toLowerCase()} project by ${site.name} in ${p.location}.`;

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const found = await getProject((await params).slug);
  if (!found) return { title: "Project not found" };
  const { project: p } = found;
  return {
    title: `${p.title} — ${p.category} project in ${p.location}`,
    description: summary(p),
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.title, description: summary(p), images: [{ url: p.image, alt: p.alt }] },
  };
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <>
      <div id="top" />
      <Header cta />
      <main id="main">
        <Suspense fallback={<div className={`container ${styles.page}`} aria-busy="true" />}>
          <ProjectContent params={params} />
        </Suspense>
      </main>
    </>
  );
}

/** Old local uploads (/media/...) are served as-is; everything else goes through image optimisation. */
const raw = (src: string) => src.startsWith("/media/");

async function ProjectContent({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const found = await getProject((await params).slug);
  if (!found) notFound();
  const { project: p, prev, next, total } = found;
  const text = paragraphs(p.description);
  const facts = [
    { label: "Location", value: p.location },
    { label: "Year", value: p.year },
    { label: "Size", value: p.area },
    { label: "Scope", value: p.scope },
  ].filter((f): f is { label: string; value: string } => !!f.value);
  const photos = [{ src: p.image, width: p.width, height: p.height, alt: p.alt }, ...(p.gallery ?? [])];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.title,
    description: summary(p),
    genre: p.category,
    locationCreated: { "@type": "Place", name: p.location },
    dateCreated: p.year,
    image: photos.map((ph) => (ph.src.startsWith("http") ? ph.src : `${site.url}${ph.src}`)),
    creator: { "@id": `${site.url}/#business` },
    url: `${site.url}/projects/${p.slug}`,
  };

  return (
    <>
      <article className={`container ${styles.page}`}>
        <Reveal as="header" className={styles.head}>
          <Link href="/projects" className={`label ${styles.back}`}>
            ← All projects
          </Link>
          <p className={`label ${styles.cat}`}>{p.category}</p>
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
            src={p.image}
            alt={p.alt}
            width={p.width}
            height={p.height}
            sizes="(max-width: 1439px) calc(100vw - 48px), 1324px"
            preload
            unoptimized={raw(p.image)}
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
              Photos <span className={styles.photosCount}>({photos.length})</span>
            </h2>
            <ProjectGallery photos={photos.slice(1)} title={p.title} startAt={2} />
          </section>
        )}

        <div className={styles.cta}>
          <p className={styles.ctaText}>Planning a space like this?</p>
          <Link href="/contact" className="btn btn-solid">
            Start your project
          </Link>
        </div>

        {total > 1 && (
          <nav className={styles.pager} aria-label="More projects">
            <Link href={`/projects/${prev.slug}`} className={styles.pagerLink}>
              <span className="label muted">← Previous</span>
              <span className={styles.pagerTitle}>{prev.title}</span>
            </Link>
            <Link href={`/projects/${next.slug}`} className={`${styles.pagerLink} ${styles.pagerNext}`}>
              <span className="label muted">Next →</span>
              <span className={styles.pagerTitle}>{next.title}</span>
            </Link>
          </nav>
        )}
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
