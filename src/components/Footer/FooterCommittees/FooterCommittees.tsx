"use client";

import { useId, useState } from "react";
import { COMPLIANCE_GROUPS } from "@/lib/statutory/statutory-data";
import styles from "./FooterCommittees.module.scss";

/** Footer item that opens a Mumbai / Bengaluru tabbed list of committee PDFs. */
export function FooterCommittees({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const id = useId();
  const group = COMPLIANCE_GROUPS[tab];

  return (
    <div className={styles.root}>
      <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        {title}
        <span className={`${styles.caret} ${open ? styles.caretOpen : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <div id={id} className={styles.panel}>
          <div className={styles.tabs} role="tablist" aria-label="Campus">
            {COMPLIANCE_GROUPS.map((g, i) => (
              <button
                key={g.title}
                type="button"
                role="tab"
                aria-selected={i === tab}
                className={`${styles.tab} ${i === tab ? styles.tabActive : ""}`}
                onClick={() => setTab(i)}>
                {g.title}
              </button>
            ))}
          </div>
          {group.links.length ? (
            <ul className={styles.list} role="tabpanel">
              {group.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty} role="tabpanel">Will be published soon.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
