import Link from "next/link";

import type { LifeData } from "@/lib/life/life-data";
import { DirectorMessage } from "@/components/campus/DirectorMessage";
import styles from "./LifePage.module.scss";

/**
 * Two years in pictures: two marquee rows (top scrolls left->right, bottom right->left).
 */
export function LifeGallery({ gallery }: { gallery: LifeData["gallery"] }) {
  // Client request: the filter tabs (sub-sections) are hidden; every image shows.
  const imgs = gallery.images;

  const row1 = imgs.slice(0, 5);
  const row2 = imgs.slice(5);
  // Four copies so the -50% translate loops seamlessly.
  const loop = (a: string[]) => [...a, ...a, ...a, ...a];

  return (
    <section className={styles.gallery}>
      <div className={`container ${styles.galleryHead}`}>
        <div className={styles.galleryHeadText}>
          <h2 className={styles.headingLight}>{gallery.heading}</h2>
          {gallery.subtitleHtml ? (
            <DirectorMessage html={gallery.subtitleHtml} className={`${styles.sectionBodyLight} ${styles.richText}`} wordBudget={45} />
          ) : (
            <p className={styles.sectionBodyLight}>
              {gallery.subtitle[0]} {gallery.subtitle[1]}
            </p>
          )}
        </div>
        <Link
          href={gallery.cta.href}
          className={styles.outlineBtn}>
          {gallery.cta.label}
        </Link>
      </div>

            <div className={styles.galleryRows}>
        <div
          key="r1"
          className={`${styles.galleryRow} ${styles.galleryMarquee}`}
          aria-hidden="true">
          {loop(row1).map((src, i) => (
            <img
              key={i}
              src={src}
              alt=""
            />
          ))}
        </div>
        <div
          key="r2"
          className={`${styles.galleryRow} ${styles.galleryRowOffset}`}
          aria-hidden="true">
          {loop(row2).map((src, i) => (
            <img
              key={i}
              src={src}
              alt=""
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default LifeGallery;
