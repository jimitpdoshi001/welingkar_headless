import Link from "next/link";
import type { ReactNode } from "react";

import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import { SearchOverlay } from "@/components/SearchOverlay/SearchOverlay";
import { SearchProvider } from "@/components/SearchOverlay/search-context";
import type { MediaGridData } from "@/lib/medialist/media-data";
import { MediaCardItem } from "./MediaCardItem";
import { MediaFilterGrid } from "./MediaFilterGrid";
import styles from "./MediaGridPage.module.scss";

/** `body` replaces the built-in filter bar, grid and Load More (e.g. the Drupal-driven Events grid). */
export function MediaGridPage({ data, body }: { data: MediaGridData; body?: ReactNode }) {
  return (
    <SearchProvider>
      <div className="GlobalLayout">
        <Header transparentHero />

        <main data-auto-reveal="reveal">
          <section className={styles.hero}>
            <img
              src={data.hero.image}
              alt=""
              className={styles.heroImage}
            />
            <div className={styles.heroOverlay} />
            <div className={`container ${styles.heroInner}`}>
              <nav className={styles.breadcrumb}>
                <Link href="/">Home</Link> <span>›</span> <span>{data.hero.crumb}</span>
              </nav>
              <h1 className={styles.heroTitle}>{data.hero.title}</h1>
              <p className={styles.heroSubtitle}>{data.hero.subtitle}</p>
            </div>
          </section>

          <section className={`container ${styles.block}`}>
            {data.tabs && (
              <div className={styles.tabs}>
                {data.tabs.map((t) => (
                  <Link
                    key={t.label}
                    href={t.href}
                    className={`${styles.tab} ${t.active ? styles.tabActive : ""}`}>
                    {t.label}
                  </Link>
                ))}
              </div>
            )}

            {body ?? (
              <>
            {data.tabs ? (
              <MediaFilterGrid cards={data.cards} />
            ) : (
              <>
                <div className={styles.filterBar}>
                  <div className={styles.years}>
                    {data.filters.map((y, i) => (
                      <span
                        key={y}
                        className={`${styles.year} ${i === 0 ? styles.yearActive : ""}`}>
                        {y}
                      </span>
                    ))}
                  </div>
                  <span className={styles.select}>Select Campus ▾</span>
                </div>

                <div className={styles.grid}>
                  {data.cards.map((c) => (
                    <MediaCardItem
                      key={c.id}
                      card={c}
                    />
                  ))}
                </div>
              </>
            )}

            {data.loadMore && (
              <div className={styles.loadMore}>
                <button
                  type="button"
                  className="btn accent-outline">
                  Load More
                </button>
              </div>
            )}
              </>
            )}
          </section>
        </main>

        <SearchOverlay />
        <ScrollToTop />
        <Footer />
      </div>
    </SearchProvider>
  );
}

export default MediaGridPage;
