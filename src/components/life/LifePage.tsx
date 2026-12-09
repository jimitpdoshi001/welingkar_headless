import Link from "next/link";

import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import { SearchOverlay } from "@/components/SearchOverlay/SearchOverlay";
import { SearchProvider } from "@/components/SearchOverlay/search-context";
import type { LifeData } from "@/lib/life/life-data";
import { StickyInPageNav } from "@/components/campus/StickyInPageNav/StickyInPageNav";
import { LifeCarousel } from "./LifeCarousel/LifeCarousel";
import { LifeGallery } from "./LifeGallery";
import { SafeHtml } from "@/components/SafeHtml/SafeHtml";
import { ClampText } from "./ClampText/ClampText";
import { DirectorMessage } from "@/components/campus/DirectorMessage";
import styles from "./LifePage.module.scss";

export function LifePage({ data }: { data: LifeData }) {
  // Bengaluru uses a terracotta/red accent (Figma 1445:129); Mumbai is purple.
  const isRed = data.accent === "red";

  return (
    <SearchProvider>
      <div className="GlobalLayout">
        <Header transparentHero />

        {/* data-auto-reveal: scroll fade-in for text, media and buttons.
            --life-band drives the gallery/visit band colour per campus. */}
        <main
          data-auto-reveal="reveal"
          style={{ ["--life-band" as string]: isRed ? "#b04535" : "var(--color-secondary)" }}>
          {/* Hero (Figma 1384:134): 650px, breadcrumb top-left, title bottom-left. */}
          <section className={styles.hero}>
            <img
              src={data.hero.image}
              alt=""
              className={styles.heroImage}
            />
            <div className={styles.heroOverlay} />
            <div className={`container ${styles.heroInner}`}>
              <nav
                className={styles.breadcrumb}
                aria-label="Breadcrumb">
                <Link href="/">Home</Link> <span>-</span> <span>Life @ WeSchool</span>
              </nav>
              <div>
                <h1 className={styles.heroTitle}>{data.hero.title}</h1>
                <p className={styles.heroSubtitle}>{data.hero.subtitle}</p>
              </div>
            </div>
          </section>

          {/* Intro + collage (Figma 1384:359, 1392:137) */}
          <section className={styles.introBand}>
            <div className={`container ${styles.intro}`}>
              <div className={styles.introText}>
                {data.intro.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                <p className={styles.introHighlight}>{data.intro.highlight}</p>
              </div>
              <div className={styles.collage}>
                <img
                  src={data.intro.images[0]}
                  alt=""
                  className={styles.collageMain}
                />
                <img
                  src={data.intro.images[1]}
                  alt=""
                  className={styles.collageA}
                />
                <img
                  src={data.intro.images[2]}
                  alt=""
                  className={styles.collageB}
                />
              </div>
            </div>
          </section>

          {/* "Two campuses" intro: above the campus tabs (client request). */}
          {data.campus.topHeading ? (
            <section className={`container ${styles.campusTop} ${styles.campusTopAbove}`}>
              <h2 className={styles.heading}>{data.campus.topHeading}</h2>
              {data.campus.topHtml ? <SafeHtml html={data.campus.topHtml} className={styles.richSub} /> : null}
            </section>
          ) : null}

          {/* Campus tabs (Figma 1477:131): docks under the header once scrolled past. */}
          <StickyInPageNav
            className={styles.tabsBar}
            label="Campus">
            <div className={`container ${styles.tabs}`}>
              {data.tabs.map((t, i) => (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-current={i === data.activeTab ? "page" : undefined}
                  className={`${styles.tab} ${i === data.activeTab ? styles.tabActive : ""}`}>
                  {t.label}
                </Link>
              ))}
            </div>
          </StickyInPageNav>

          {/* Campus feature cards: 400 x 500, glass caption; hover turns the card purple. */}
          <section className={`container ${styles.campus}`}>
            {data.campus.topHeading ? (
              <h3 className={styles.campusName}>{data.campus.heading}</h3>
            ) : (
              <h2 className={styles.heading}>{data.campus.heading}</h2>
            )}
            {data.campus.tagline ? <p className={styles.tagline}>{data.campus.tagline}</p> : null}
            <p className={styles.sub}>{data.campus.subtitle}</p>
            <div className={styles.cardGrid}>
              {data.campus.cards.map((c) => (
                <article
                  key={c.id}
                  className={`${styles.featureCard} ${isRed ? styles.featureCardred : ""}`}>
                  <img
                    src={c.image}
                    alt=""
                  />
                  <div className={styles.featureBody}>
                    <h3>{c.title}</h3>
                    <ClampText text={c.body} />
                  </div>
                </article>
              ))}
            </div>

            {/* Facilities + Hostel/Address: 20px below the cards (Figma 1397:257). */}
            <div className={styles.infoBar}>
              <h3>{data.facilities.heading}</h3>
              <p>{data.facilities.text}</p>
              {data.facilities.cta ? (
                // External links (http...) open in a new tab.
                <Link
                  href={data.facilities.cta.href}
                  className={`btn primary ${styles.hostelCta}`}
                  {...(/^https?:\/\//i.test(data.facilities.cta.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {data.facilities.cta.label}
                </Link>
              ) : null}
            </div>
            <div className={styles.infoBar}>
                <h3>{data.hostel.heading}</h3>
                <p>{data.hostel.lines}</p>
                {data.hostel.cta ? (
                  // External links (http...) open in a new tab.
                  <Link
                    href={data.hostel.cta.href}
                    className={`btn primary ${styles.hostelCta}`}
                    {...(/^https?:\/\//i.test(data.hostel.cta.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {data.hostel.cta.label}
                  </Link>
                ) : null}
              {/* <div className={styles.infoBox}>
                <h3>{data.address.heading}</h3>
                <p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address.mapQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.mapLink}>
                    {data.address.text}
                  </a>
                  <span className={styles.line}>
                    TEL :{" "}
                    <a
                      href={`tel:${data.address.tel.replace(/[^\d+]/g, "")}`}
                      className={styles.telLink}>
                      {data.address.tel}
                    </a>
                  </span>
                </p>
              </div> */}
            </div>
          </section>

          {/* Run by students (Figma 1409:221): 872px photo band, copy top-left, cells bottom. */}
          <section className={styles.cells}>
            <img
              src={data.cells.image}
              alt=""
              className={styles.cellsBg}
            />
            <div className={styles.cellsOverlay} />
            <div className={`container ${styles.cellsInner}`}>
              <div className={styles.cellsIntro}>
                <h2 className={styles.headingLight}>{data.cells.heading}</h2>
                {data.cells.bodyHtml ? (
                  <DirectorMessage html={data.cells.bodyHtml} className={styles.cellsRich} wordBudget={60} />
                ) : (
                  data.cells.body.split("\n").map((para, i) => (
                    <p
                      key={i}
                      className={styles.cellsBody}>
                      {para}
                    </p>
                  ))
                )}
              </div>
              {data.cells.label ? <h3 className={styles.cellsLabel}>{data.cells.label}</h3> : null}
              <div className={styles.cellGrid}>
                {data.cells.items.map((c) => (
                  <div
                    key={c.title}
                    className={styles.cell}>
                    <h4>{c.title}</h4>
                    <p>{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Two years in pictures (Figma 1413:323): filter tabs switch the
              images; two full-bleed marquee rows (L->R and R->L). */}
          <LifeGallery gallery={data.gallery} />

          {/* Happening now (Figma 1419:328): 505 x 280 outlined cards with arrows. */}
          <section className={styles.happening}>
            <div className="container">
              <LifeCarousel
                label="events"
                slideClassName={styles.eventSlide}
                header={
                  <div>
                    <h2 className={styles.heading}>{data.happening.heading}</h2>
                    {data.happening.subtitleHtml ? (
                      <DirectorMessage html={data.happening.subtitleHtml} className={`${styles.subTight} ${styles.richText}`} wordBudget={45} />
                    ) : (
                      <p className={styles.subTight}>{data.happening.subtitle}</p>
                    )}
                  </div>
                }>
                {data.happening.events.map((e) => (
                  <article
                    key={e.id}
                    className={styles.eventCard}>
                    <h3>{e.title}</h3>
                    <p className={styles.eventWhen}>{e.when}</p>
                    <p className={styles.eventHost}>{e.host}</p>
                    <p className={styles.eventDesc}>{e.desc}</p>
                    <Link
                      href={e.href}
                      className={styles.readLink}>
                      Details and registration →
                    </Link>
                  </article>
                ))}
              </LifeCarousel>
              <div className={styles.rowCta}>
                <Link
                  href={data.happening.cta.href}
                  className={styles.readLink}>
                  {data.happening.cta.label} →
                </Link>
              </div>
            </div>
          </section>

          {/* Ideas (Figma 1419:326 band, 1419:425 cards) */}
          <section className={styles.ideas}>
            <div className="container">
              <LifeCarousel
                label="stories"
                slideClassName={styles.storySlide}
                header={
                  <div>
                    <h2 className={styles.heading}>{data.ideas.heading}</h2>
                    {data.ideas.subtitleHtml ? (
                      <DirectorMessage html={data.ideas.subtitleHtml} className={`${styles.subTight} ${styles.richText}`} wordBudget={45} />
                    ) : (
                      <p className={styles.subTight}>{data.ideas.subtitle}</p>
                    )}
                  </div>
                }>
                {data.ideas.stories.map((s) => (
                  <article
                    key={s.id}
                    className={`${styles.featureCard} ${styles.storyCard} ${isRed ? styles.featureCardred : ""}`}>
                    <img
                      src={s.image}
                      alt=""
                    />
                    <div className={styles.featureBody}>
                      <span className={styles.storyTag}>{s.tag}</span>
                      <h3>{s.title}</h3>
                      <p className={styles.storyMeta}>{s.meta}</p>
                    </div>
                  </article>
                ))}
              </LifeCarousel>
              {/* The trailing email address in the note becomes a mailto link. */}
              <p className={styles.ideasNote}>
                {data.ideas.note.replace(/\S+@\S+$/, "")}
                <a href={`mailto:${data.ideas.note.match(/\S+@\S+$/)?.[0] ?? ""}`}>{data.ideas.note.match(/\S+@\S+$/)?.[0]}</a>
              </p>
            </div>
          </section>

          {/* For current students (Figma 1419:447): 294 x 130 outlined cards. */}
          <section className={`${styles.students}`}>
            <div className="container">
              <h2 className={styles.heading}>{data.students.heading}</h2>
              {data.students.descriptionHtml ? <SafeHtml html={data.students.descriptionHtml} className={styles.richSub} /> : null}
              <div className={styles.studentGrid}>
                {data.students.items.map((s) => (
                  <div
                    key={s.title}
                    className={styles.studentCard}>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Come see it for yourself (Figma 1424:487): 350px purple band. */}
          {/* <section className={styles.visit}>
            <div className="container">
              <h2 className={styles.headingLight}>{data.visit.heading}</h2>
              <p className={styles.visitSub}>{data.visit.subtitle}</p>
              <div className={styles.visitCtas}>
                <Link
                  href={data.visit.primary.href}
                  className={styles.fillBtn}>
                  {data.visit.primary.label}
                </Link>
                <Link
                  href={data.visit.secondary.href}
                  className={styles.outlineBtn}>
                  {data.visit.secondary.label}
                </Link>
              </div>
            </div>
          </section> */}
        </main>

        <SearchOverlay />
        <ScrollToTop />
        <Footer />
      </div>
    </SearchProvider>
  );
}

export default LifePage;
