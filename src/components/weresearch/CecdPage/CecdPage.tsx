import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import { SearchOverlay } from "@/components/SearchOverlay/SearchOverlay";
import { SearchProvider } from "@/components/SearchOverlay/search-context";
import { SafeHtml } from "@/components/SafeHtml/SafeHtml";
import { LogoMarquee } from "@/components/LogoMarquee/LogoMarquee";
import { WeResearchBreadcrumb } from "@/components/weresearch/WeResearchBreadcrumb";
import wf from "@/components/wefactor/WeFactorDetailPage.module.scss";
import wr from "@/components/weresearch/WeResearchPage.module.scss";
import fg from "@/components/paragraphs/FacultyGrid/FacultyGrid.module.scss";
import { CECD } from "@/lib/weresearch/cecd-data";
import styles from "./CecdPage.module.scss";

/**
 * /weresearch/cases: CECD Bengaluru. Built from existing section styles:
 * page intro (CDC / WeFactor), faculty cards (FacultyGrid), logo carousel (home partners),
 * coloured link band and cream band (WeResearch Bengaluru).
 */
export function CecdPage({ data = CECD }: { data?: typeof CECD }) {
  return (
    <SearchProvider>
      <div className="GlobalLayout">
        <Header />
        {/* Bengaluru colours: terracotta bands, as on the WeResearch Bengaluru page. */}
        <main data-auto-reveal="reveal" style={{ "--wr-band": "#b04535" } as React.CSSProperties}>
          <section className={`container ${wf.intro} ${styles.intro}`}>
            <WeResearchBreadcrumb current="CECD" parent={{ label: "WeResearch", href: "/we-research-bengaluru" }} tone="dark" />
            <h1 className={wf.textTitle}>{data.title}</h1>
            <p className={wf.textBody}>{data.about}</p>
          </section>

          <section className={`container ${styles.block}`}>
            <h2 className={wr.heading}>{data.activitiesHeading}</h2>
            <ul className={styles.bullets}>
              {data.activities.map((a) => (
                <li key={a.slice(0, 40)}>{a}</li>
              ))}
            </ul>
          </section>

          <section className={`container ${styles.block}`}>
            <h2 className={wr.heading}>Team</h2>
            <div className={`${fg.grid} ${styles.team}`}>
              {data.team.map((m) => (
                <div key={m.name} className={fg.card}>
                  <div className={fg.imageContainer}>
                    <img src={m.image} alt={m.name} className={fg.cardImage} loading="lazy" />
                  </div>
                  <div className={fg.cardBody}>
                    <h3 className={fg.name}>{m.name}</h3>
                    <p className={fg.designation}>{m.designation}</p>
                  </div>
                </div>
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
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={`btn accent ${wr.smallBtn}`}>
                    {l.label}
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className={`container ${styles.block}`}>
            <h2 className={wr.heading}>CECD Achievements</h2>
            {data.achievements.map((y) => (
              <div key={y.year} className={styles.year}>
                <h3 className={styles.yearLabel}>{y.year}</h3>
                <ul className={styles.bullets}>
                  {y.items.map((html) => (
                    <li key={html.slice(0, 50)}>
                      <SafeHtml html={html} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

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

          <section className={`container ${styles.block}`}>
            <h2 className={wr.heading}>CECD Event Snapshots</h2>
            <ul className={styles.events}>
              {data.events.map((e) => (
                <li key={e.title}>
                  <img src={e.image} alt={e.title} loading="lazy" />
                  <p>{e.title}</p>
                </li>
              ))}
            </ul>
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
        </main>
        <Footer />
        <SearchOverlay />
        <ScrollToTop />
      </div>
    </SearchProvider>
  );
}
