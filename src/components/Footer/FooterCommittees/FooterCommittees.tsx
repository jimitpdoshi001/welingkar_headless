"use client";

import { useId, useState } from "react";
import { COMPLIANCE_GROUPS } from "@/lib/statutory/statutory-data";
import styles from "./FooterCommittees.module.scss";

/**
 * Footer "Compliance Committees - <Campus>" accordions, one per campus that has
 * documents (Bengaluru appears once its list is added). One open at a time.
 */
export function FooterCommittees({ title }: { title: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const id = useId();

  return (
    <>
      {COMPLIANCE_GROUPS.filter((g) => g.links.length).map((g) => {
        const isOpen = open === g.title;
        const panelId = `${id}-${g.title}`;
        return (
          <div key={g.title} className={styles.root}>
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : g.title)}>
              {title} - {g.title}
              <span className={`${styles.caret} ${isOpen ? styles.caretOpen : ""}`} aria-hidden="true" />
            </button>
            {isOpen ? (
              <ul id={panelId} className={styles.list}>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </>
  );
}
