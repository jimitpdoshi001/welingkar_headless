"use client";

import { useId, useState } from "react";
import { COMPLIANCE_GROUPS } from "@/lib/statutory/statutory-data";
import styles from "./FooterCommittees.module.scss";

/**
 * Footer "Compliance Committees" dropdown for one campus. Renders nothing until
 * that campus has documents in COMPLIANCE_GROUPS.
 */
export function FooterCommittees({ title, campus }: { title: string; campus: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const links = COMPLIANCE_GROUPS.find((g) => g.title.toLowerCase() === campus.toLowerCase())?.links ?? [];
  if (!links.length) return null;

  return (
    <div className={styles.root}>
      <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
        {title}
        <span className={`${styles.caret} ${open ? styles.caretOpen : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <ul id={panelId} className={styles.list}>
          {links.map((l) => (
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
}
