"use client";

import { useMemo, useState } from "react";

import type { MediaCard } from "@/lib/medialist/media-data";
import { MediaCardItem } from "./MediaCardItem";
import styles from "./MediaGridPage.module.scss";

const CATEGORIES = ["News", "Press Release"] as const;

/** Card date ("May 09, 2025") as a timestamp; undated cards sort last. */
const timeOf = (card: MediaCard) => {
  const t = Date.parse(card.date);
  return Number.isNaN(t) ? 0 : t;
};

/** Category, year and sort dropdowns over the media cards (filtering runs in the browser). */
export function MediaFilterGrid({ cards }: { cards: MediaCard[] }) {
  const [category, setCategory] = useState("");
  const [year, setYear] = useState("");
  // "" keeps the editorial order until a sort option is picked.
  const [sort, setSort] = useState<"" | "newest" | "oldest">("");

  // Year options come from the cards themselves, newest year first.
  const years = useMemo(
    () => [...new Set(cards.map(timeOf).filter(Boolean).map((t) => String(new Date(t).getFullYear())))].sort().reverse(),
    [cards],
  );

  const visible = useMemo(() => {
    const list = cards.filter(
      (c) => (!category || c.category === category) && (!year || (timeOf(c) && String(new Date(timeOf(c)).getFullYear()) === year)),
    );
    if (!sort) return list;
    // Stable sort keeps the original order for cards with the same date.
    return list.sort((a, b) => (sort === "newest" ? timeOf(b) - timeOf(a) : timeOf(a) - timeOf(b)));
  }, [cards, category, year, sort]);

  return (
    <>
      <div className={styles.filterBar}>
        <select
          aria-label="Select Category"
          className={`${styles.select} ${styles.filterSelect}`}
          value={category}
          onChange={(e) => setCategory(e.target.value)}>
          <option value="">Select Category</option>
          {CATEGORIES.map((c) => (
            <option
              key={c}
              value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Select Year"
          className={`${styles.select} ${styles.filterSelect}`}
          value={year}
          onChange={(e) => setYear(e.target.value)}>
          <option value="">Select Year</option>
          {years.map((y) => (
            <option
              key={y}
              value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort By"
          className={`${styles.select} ${styles.filterSelect}`}
          value={sort}
          onChange={(e) => setSort(e.target.value as "" | "newest" | "oldest")}>
          <option value="">Sort By</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((c) => (
            <MediaCardItem
              key={c.id}
              card={c}
            />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>No items match the selected filters.</p>
      )}
    </>
  );
}
