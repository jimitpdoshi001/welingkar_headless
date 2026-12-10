"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@/assets/svg/Arrows";
import { useScrollEdges } from "@/util/useScrollEdges";
import { SafeHtml } from "@/components/SafeHtml/SafeHtml";
import styles from "@/components/about/AboutPage.module.scss";
import local from "./CecdPage.module.scss";

type Year = { year: string; items: string[] };

// Trophy icons from the About Us awards (Drupal), rotated across cards.
const ICONS = [1, 2, 3, 4].map(
  (n) => `/weresearch/cecd/award-trophy-${n}.webp`,
);

/** Same layout as the About Us "Honours & Achievements" section: year rail, big year, card track. */
export function CecdAwards({
  heading,
  years,
}: {
  heading: string;
  years: Year[];
}) {
  const [active, setActive] = useState(years[0]?.year ?? "");
  const trackRef = useRef<HTMLDivElement | null>(null);
  // Arrow state; re-checked when the year (and so the cards) changes.
  const edges = useScrollEdges(trackRef, active);
  // New year: start its cards from the first one.
  useEffect(() => { trackRef.current?.scrollTo({ left: 0 }); }, [active]);
  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el)
      el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" });
  };
  const items = years.find((y) => y.year === active)?.items ?? [];

  return (
    <section id="awards" className="bg-light-yellow">
      <div className={`container ${styles.block} ${styles.honours}`}>
        <div className={styles.yearNav}>
          {years.map((y) => (
            <button
              key={y.year}
              type="button"
              className={`${styles.year} ${y.year === active ? styles.yearActive : ""}`}
              onClick={() => setActive(y.year)}
            >
              {y.year}
            </button>
          ))}
        </div>
        <div className={styles.honoursMain}>
          <h2 className={styles.heading}>{heading}</h2>
          <span className={styles.bigYear} aria-hidden="true">
            {active}
          </span>
          <button
            type="button"
            className={`${styles.hArrow} ${styles.hPrev}`}
            data-slider-arrow
                    disabled={!edges.overflows || edges.atStart}
                    onClick={() => scroll(-1)}
            aria-label="Previous"
          >
            <ArrowLeft width={7} height={10} />
          </button>
          <button
            type="button"
            className={`${styles.hArrow} ${styles.hNext}`}
            data-slider-arrow
                    disabled={!edges.overflows || edges.atEnd}
                    onClick={() => scroll(1)}
            aria-label="Next"
          >
            <ArrowRight width={7} height={10} />
          </button>
          <div className={styles.honoursTrack} ref={trackRef}>
            {items.map((html, i) => (
              <article key={html.slice(0, 50)} className={styles.honourCard}>
                <img src={ICONS[i % ICONS.length]} alt="" />
                <SafeHtml
                  html={html}
                  className={`${styles.honourText} ${styles.rich} ${local.awardText}`}
                />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
