import Link from "next/link";
import { PageShell } from "@/components/shell/PageShell";
import { SafeHtml } from "@/components/SafeHtml/SafeHtml";
import { LogoMarquee } from "@/components/LogoMarquee/LogoMarquee";
import wf from "@/components/wefactor/WeFactorDetailPage.module.scss";
import wr from "@/components/weresearch/WeResearchPage.module.scss";
import fg from "@/components/paragraphs/FacultyGrid/FacultyGrid.module.scss";
import { facultyPerson } from "@/lib/drupal/faculty-api";
import { CECD } from "@/lib/weresearch/cecd-data";
import styles from "./CecdPage.module.scss";

/**
 * /weresearch/cases: CECD Bengaluru. Built from existing pieces: site page banner (PageShell),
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
  return (
    <PageShell
      title={data.title}
      image="/weresearch/cecd.webp"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "WeResearch", href: "/we-research-bengaluru" },
        { label: "CECD" },
      ]}
    >
      {/* Bengaluru colours: terracotta bands, as on the WeResearch Bengaluru page. */}
      <div style={{ "--wr-band": "#b04535" } as React.CSSProperties}>
        <section className={`container ${styles.block}`}>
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
      </div>
    </PageShell>
  );
}
