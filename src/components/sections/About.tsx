import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { IconArrowUpRight } from "../icons";
import styles from "./About.module.css";

const photoAlt =
  "Bidisha Bhattacharya, Founder and Principal Architect of Studio.B Architects, seated in a designed lounge interior";

function Photo({ eager }: { eager: boolean }) {
  return (
    <Reveal as="figure" className={styles.photo} delay={0.12}>
      <Image
        src="/images/about-studio.jpg"
        alt={photoAlt}
        width={1024}
        height={1280}
        loading={eager ? "eager" : "lazy"}
        sizes="(max-width: 809px) 100vw, 45vw"
      />
    </Reveal>
  );
}

/** "About Studio.B Architects": the practice in one paragraph. First on /about (as the page's h1)
    and on the home page above the founder introduction. */
function StudioIntro({ heading: H }: { heading: "h1" | "h2" }) {
  return (
    <div className={`container ${styles.studio}`}>
      <Reveal className={styles.studioInner}>
        <p className={`label ${styles.eyebrow}`}>About us</p>
        <H id="about-title" className={styles.title}>
          About Studio.B Architects
        </H>
        <span className={`rule ${styles.studioRule}`} aria-hidden="true" />
        <p className={styles.lead}>
          Studio.B Architects is a Guwahati-based architecture and design practice working across Northeast
          India. The firm focuses on creating thoughtful, functional and context-responsive spaces through
          architecture, interior design, renovation and project planning.
        </p>
      </Reveal>
    </div>
  );
}

/** Home-page "About us": the studio, then a short founder introduction that links to the full profile. */
function AboutSummary() {
  return (
    <section id="about" className={styles.home} aria-labelledby="about-title">
      <StudioIntro heading="h2" />
      <div className={`container ${styles.wrap}`}>
        <Reveal className={styles.copy}>
          <h3 className={styles.title}>About us</h3>
          <p className={`label ${styles.tag}`}>Founder &amp; Principal Architect</p>
          <p className={styles.lead}>
            Bidisha Bhattacharya is the Founder and Principal Architect of Studio.B Architects, a
            Guwahati-based architecture and design practice.
          </p>
          <p className={styles.para}>
            After more than five years working in Mumbai, she returned to the Northeast and founded Studio.B
            to bring together thoughtful design, practical planning and a strong understanding of how
            buildings are actually built.
          </p>
          <p className={styles.para}>
            She believes that good architecture begins with listening to the client, understanding the site
            and getting the fundamentals right.
          </p>
          <Link href="/about" className={`btn ${styles.more}`}>
            Read Bidisha&rsquo;s story <IconArrowUpRight width={12} height={12} />
          </Link>
        </Reveal>
        <Photo eager={false} />
      </div>
    </section>
  );
}

/** /about: the studio first, then the full profile of the founder and principal architect. */
function AboutProfile() {
  return (
    <section id="about" aria-labelledby="about-title">
      <StudioIntro heading="h1" />

      <div className={`container ${styles.wrap} ${styles.afterStudio}`}>
        <Reveal className={styles.copy}>
          <h2 className={styles.title}>About Bidisha Bhattacharya</h2>
          <p className={styles.lead}>
            Bidisha Bhattacharya is the Founder and Principal Architect of Studio.B Architects, a
            Guwahati-based architecture and design practice.
          </p>
          <p className={styles.para}>
            A graduate in Architecture in 2015, Bidisha began her professional journey in Mumbai, where she
            spent over five years working on a diverse range of projects. Her experience includes boutique
            and star hotels, private residences, hospitals and landscape projects, with work spanning
            Maharashtra, Kerala, Karnataka and Goa, as well as international exposure in Dubai, Kenya and
            Sri Lanka.
          </p>
        </Reveal>
        <Photo eager />
      </div>


      <div className={`container ${styles.story}`}>
        <Reveal className={styles.storyHead}>
          <h2 className={styles.storyTitle}>The practice</h2>
        </Reveal>
        <Reveal className={styles.storyBody}>
          <p className={styles.para}>
            Returning to the Northeast, she founded Studio.B with the intention of bringing together
            thoughtful design, practical planning and a strong understanding of how buildings are actually
            built.
          </p>
          <p className={styles.para}>
            Her work spans residential, commercial, hospitality and healthcare projects, along with interior
            design and renovation. She believes that good architecture begins with listening to the client,
            understanding the site and getting the fundamentals right. In a region shaped by heavy rainfall,
            humidity and varied terrain, she pays particular attention to climate, orientation, natural
            light, ventilation, materials and the way spaces are used every day.
          </p>
          <p className={styles.para}>
            Bidisha remains closely involved throughout the design process, from the initial brief and
            planning to detailing and site coordination.
          </p>
          <blockquote className={styles.quote}>
            <p>
              For her, the real measure of a project is not just how it looks when completed, but how well it
              works for the people who use it.
            </p>
          </blockquote>
          <p className={styles.para}>
            Through Studio.B Architects, she continues to build a practice focused on creating thoughtful,
            functional and enduring spaces across Northeast India.
          </p>
          <Link href="/contact" className={`btn btn-solid ${styles.more}`}>
            Start your project
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/** Used on the home page (h2, short) and on /about (h1, full profile). */
export default function About({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  return headingLevel === 1 ? <AboutProfile /> : <AboutSummary />;
}
