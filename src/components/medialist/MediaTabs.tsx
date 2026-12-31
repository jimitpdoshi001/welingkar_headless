"use client";

import { useEffect, useState } from "react";

import type { MediaCard } from "@/lib/medialist/media-data";
import { MediaFilterGrid } from "./MediaFilterGrid";
import styles from "./MediaGridPage.module.scss";

type Tab = { id: string; label: string; cards: MediaCard[] };

/** In-page tabs (no navigation); each tab has its own Category, Year and Sort filters. */
export function MediaTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);

  // Deep link: /media#videos opens that tab (old /media/videos redirects here).
  useEffect(() => {
    const i = tabs.findIndex((t) => `#${t.id}` === window.location.hash);
    if (i > 0) setActive(i); // eslint-disable-line react-hooks/set-state-in-effect -- runs once on mount
  }, [tabs]);

  return (
    <>
      <div className={styles.tabs} role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${t.id}`}
            className={`${styles.tab} ${i === active ? styles.tabActive : ""}`}
            onClick={() => {
              setActive(i);
              history.replaceState(null, "", i ? `#${t.id}` : location.pathname);
            }}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tabs[active].id}`} aria-labelledby={`tab-${tabs[active].id}`}>
        {/* key resets the filters when switching tabs */}
        <MediaFilterGrid key={tabs[active].id} cards={tabs[active].cards} />
      </div>
    </>
  );
}
