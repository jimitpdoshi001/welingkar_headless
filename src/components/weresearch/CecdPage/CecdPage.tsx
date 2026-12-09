import Link from "next/link";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import { SearchOverlay } from "@/components/SearchOverlay/SearchOverlay";
import { SearchProvider } from "@/components/SearchOverlay/search-context";
import { WeResearchBreadcrumb } from "@/components/weresearch/WeResearchBreadcrumb";
import hero from "@/components/alumni/AlumniPage.module.scss";
import { LogoMarquee } from "@/components/LogoMarquee/LogoMarquee";
import cp from "@/components/corporate/CorporatePage.module.scss";
import campus from "@/components/campus/CampusPage.module.scss";
import { CardCarousel } from "@/components/campus/CardCarousel/CardCarousel";
import { DirectorMessage } from "@/components/campus/DirectorMessage";
import { CecdAwards } from "./CecdAwards";
import wr from "@/components/weresearch/WeResearchPage.module.scss";
import fg from "@/components/paragraphs/FacultyGrid/FacultyGrid.module.scss";
import { facultyPerson } from "@/lib/drupal/faculty-api";
import { CECD } from "@/lib/weresearch/cecd-data";
import styles from "./CecdPage.module.scss";

/**
 * /weresearch/cases: CECD Bengaluru. Built from existing pieces: Corporate Mumbai banner (AlumniPage hero),
 * faculty cards with Drupal photos (FacultyGrid), logo carousel (home partners),
 * coloured link band and cream band (WeResearch Bengaluru).
 */
export async function CecdPage({ data = CECD }: { data?: typeof CECD }) {
  // Team photos + profile links from Drupal faculty (same cut-out photos as faculty pages); doc photo as fallback.
  const team = await Promise.all(
    data.team.map(async (m) => {
      const p = await facultyPerson(m.name).catch(
        () => ({}) as { href?: string; image?: string },
      );
      return { ...m, image: p.image || m.image, href: p.href };
    }),
  );
  // Activities as a bullet list (static copy, escaped) for the rich-text Show more block.
  const esc = (t: string) =>
    t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // One <ul> per bullet so "Show more" can keep the first bullets visible.
  const activitiesHtml = data.activities
    .map((a) => `<ul><li>${esc(a)}</li></ul>`)
    .join("");
  return (
    <SearchProvider>
      <div className="GlobalLayout">
        <Header transparentHero />
        <main data-auto-reveal="reveal">
          {/* Banner: same hero as Corporates Mumbai (1440x650, gradients). */}
          <section className={hero.hero}>
            <img src="/weresearch/cecd.webp" alt="" className={hero.heroImg} />
            <div className={`container ${hero.heroInner}`}>
              <WeResearchBreadcrumb
                current="CECD"
                parent={{ label: "WeResearch", href: "/we-research-bengaluru" }}
                className={hero.breadcrumb}
              />
              <div>
                <h1 className={hero.heroHeading}>{data.title}</h1>
                <p className={hero.heroBody}>{data.about}</p>
              </div>
            </div>
          </section>
          {/* Bengaluru colours: terracotta bands, as on the WeResearch Bengaluru page. */}
          <div
            style={
              {
                "--wr-band": "#b04535",
                "--campus-band": "#b04535",
              } as React.CSSProperties
            }
          >
            {/* Same layout as Corporates Mumbai "Industry-Academia Engagement". */}
            <section className={cp.overview}>
              <img
                src="/library/decor-triangle.svg"
                alt=""
                className={cp.decor}
                aria-hidden="true"
              />
              <div className={`container ${cp.split}`}>
                <div>
                  <h2 className={cp.heading}>{data.activitiesHeading}</h2>
                  <DirectorMessage
                    html={activitiesHtml}
                    className={`${cp.richBody} ${styles.activities}`}
                    wordBudget={70}
                  />
                </div>
                <img
                  src={data.activitiesImage}
                  alt="CECD case writing workshop"
                  className={cp.overviewImg}
                />
              </div>
            </section>

            <section className={`container ${styles.block}`}>
              <h2 className={wr.heading}>Team</h2>
              <div className={`${fg.grid} ${styles.team}`}>
                {team.map((m) => (
                  <article key={m.name} className={fg.card}>
                    <div className={fg.imageContainer}>
                      <img
                        src={m.image}
                        alt={m.name}
                        className={fg.cardImage}
                        loading="lazy"
                      />
                    </div>
                    <div className={fg.cardBody}>
                      <h3 className={fg.name}>{m.name}</h3>
                      <p className={fg.designation}>{m.designation}</p>
                      {m.href ? (
                        <Link href={m.href} className={fg.readMore}>
                          Read More
                        </Link>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className={`container ${styles.block}`}>
              <h2 className={wr.heading}>CECD Collaborations</h2>
              <div className={styles.logos}>
                <LogoMarquee logos={data.collaborations} />
              </div>
            </section>

            {/* Publications + consulting: same band as WeResearch governance. */}
            <section className={wr.governance}>
              <div className={`container ${wr.governanceGrid}`}>
                {data.links.map((l) => (
                  <div key={l.title} className={wr.policy}>
                    <h2 className={wr.policyTitle}>{l.title}</h2>
                    <p className={wr.policyBody}>{l.body}</p>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn accent ${wr.smallBtn}`}
                    >
                      {l.label}
                    </a>
                  </div>
                ))}
              </div>
            </section>

            <CecdAwards heading="CECD Achievements" years={data.achievements} />

            {/* Student initiatives: cream band (WeResearch CECD band). */}
            <section className={wr.cecd}>
              <div className={`container ${styles.students}`}>
                <div>
                  <h2 className={wr.heading}>{data.students.heading}</h2>
                  <p className={wr.body}>{data.students.body}</p>
                </div>
                <div className={styles.stat}>
                  <strong>{data.students.stat.value}</strong>
                  <span>{data.students.stat.label}</span>
                </div>
              </div>
            </section>

            {/* Same as the campus "State-of-the-art infrastructure" carousel, without Read More. */}
            <section className={campus.band}>
              <div className={`container ${campus.block}`}>
                <CardCarousel
                  heading="CECD Event Snapshots"
                  description=""
                  cards={data.events.map((e) => ({
                    id: e.image,
                    image: e.image,
                    title: e.title,
                  }))}
                  theme="onDark"
                />
              </div>
            </section>

            <section className={`container ${styles.block}`}>
              <h2 className={wr.heading}>Testimonials</h2>
              <div className={styles.testimonials}>
                {data.testimonials.map((t) => (
                  <figure key={t.name} className={styles.quote}>
                    <blockquote>
                      {t.quote.map((q) => (
                        <p key={q.slice(0, 40)}>{q}</p>
                      ))}
                    </blockquote>
                    <figcaption>
                      <img src={t.image} alt={t.name} loading="lazy" />
                      <span>
                        <strong>{t.name}</strong>
                        {t.role}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          </div>
        </main>
        <Footer />
        <SearchOverlay />
        <ScrollToTop />
      </div>
    </SearchProvider>
  );
}
