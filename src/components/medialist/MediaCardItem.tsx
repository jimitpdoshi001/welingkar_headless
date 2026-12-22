import Link from "next/link";

import type { MediaCard } from "@/lib/medialist/media-data";
import styles from "./MediaGridPage.module.scss";

/** One media card (image + glass caption). Shared by the static and the filterable grids. */
export function MediaCardItem({ card }: { card: MediaCard }) {
  return (
    <article className={styles.card}>
      <img
        src={card.image}
        alt={card.text}
      />
      <div className={styles.caption}>
        {card.date ? <p className={styles.date}>{card.date}</p> : null}
        <p className={styles.text}>{card.text}</p>
        <Link
          href={card.href}
          className="btn accent">
          Read More
        </Link>
      </div>
    </article>
  );
}
