import Reveal from "@/components/Reveal";
import ReelCarousel from "@/components/ReelCarousel";
import { InstagramMark } from "@/components/SocialLinks";
import { getReels, liveContent } from "@/lib/content";
import { site } from "@/lib/site";
import styles from "./Reels.module.css";

/** Instagram reels carousel on the home page. Reels are managed in the admin panel (/admin/reels). */
export default async function Reels() {
  await liveContent();
  const reels = await getReels();
  if (reels.length === 0) return null;
  const instagram = site.socials.find((s) => s.label === "Instagram")?.url;

  return (
    <section id="reels" className={styles.section} aria-labelledby="reels-title">
      <div className="container">
        <Reveal className={styles.head}>
          <div>
            <p className="label muted">(On Instagram)</p>
            <h2 id="reels-title" className="display">
              Spaces in <em className={styles.em}>motion</em>
            </h2>
            <span className={`rule ${styles.rule}`} aria-hidden="true" />
            <p className={`body ${styles.intro}`}>
              Walkthroughs, reveals and behind-the-scenes from our sites across Guwahati and Northeast India.
            </p>
          </div>
          {instagram && (
            <a className="btn" href={instagram} target="_blank" rel="noopener noreferrer">
              <InstagramMark uid="reels-follow" mono width={18} height={18} /> Follow us
            </a>
          )}
        </Reveal>
        <Reveal delay={0.1}>
          <ReelCarousel reels={reels} />
        </Reveal>
      </div>
    </section>
  );
}
