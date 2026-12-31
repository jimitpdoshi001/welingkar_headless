import Link from "next/link";

import type { MediaCard } from "@/lib/medialist/media-data";
import styles from "./MediaGridPage.module.scss";

/** One media card (image + glass caption). Shared by the static and the filterable grids. */
export function MediaCardItem({ card }: { card: MediaCard }) {
  return (
    <article className={styles.card}>
      {card.image ? (
        <img
          src={card.image}
          alt={card.imageAlt || card.text}
        />
      ) : (
        // No image in the CMS: neutral box of the same size.
        <div className={styles.imagePlaceholder} aria-hidden="true" />
      )}
      <div className={styles.caption}>
        {card.date ? <p className={styles.date}>{card.date}</p> : null}
        <p className={styles.text}>{card.text}</p>
        <Link
          href={card.href}
          className="btn accent"
          // External articles open in a new tab (site link rule).
          {...(/^https?:\/\//.test(card.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          Read More
        </Link>
      </div>
    </article>
  );
}
