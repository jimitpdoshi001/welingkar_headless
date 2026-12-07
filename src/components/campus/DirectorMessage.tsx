"use client";

import { useState, type ReactNode } from "react";

import styles from "./CampusPage.module.scss";

/**
 * Director's message (already-sanitized HTML): collapsed = about the photo's height, i.e. the first
 * WORD_BUDGET words (the last visible paragraph is cut at a word with "..."). An underlined
 * "Show more" / "Show less" link at the end of the text toggles the rest.
 * `action` (e.g. the Read More button) is shown under the message.
 */
const WORD_BUDGET = 90;

const words = (p: string) =>
  p
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

export function DirectorMessage({
  html,
  className,
  action,
  wordBudget = WORD_BUDGET,
}: {
  html: string;
  className?: string;
  action?: ReactNode;
  /** Words shown before "Show more" (defaults to WORD_BUDGET). */
  wordBudget?: number;
}) {
  const [open, setOpen] = useState(false);
  const paras = html.match(/<p[\s\S]*?<\/p>/gi) ?? [`<p>${html}</p>`];
  // Keep whole paragraphs while they fit the budget; cut the first one that overflows (as plain text).
  const collapsedParas: string[] = [];
  let left = wordBudget;
  for (const p of paras) {
    const w = words(p);
    if (w.length <= left) {
      collapsedParas.push(p);
      left -= w.length;
      continue;
    }
    if (left > 10)
      collapsedParas.push(
        `<p>${w
          .slice(0, left)
          .join(" ")
          .replace(/[<>]/g, "") /* text already HTML-escaped; tags stripped */}...</p>`,
      );
    break;
  }
  const long =
    collapsedParas.length < paras.length ||
    collapsedParas.at(-1) !== paras[collapsedParas.length - 1];
  const shown = open || !long ? paras : collapsedParas;
  const inner = (p: string) => p.replace(/^<p[^>]*>|<\/p>$/gi, "");

  return (
    <>
      <div className={className}>
        {shown.map((p, i) => (
          <p key={i}>
            <span dangerouslySetInnerHTML={{ __html: inner(p) }} />
            {/* Show more / Show less sits at the end of the last visible paragraph. */}
            {long && i === shown.length - 1 ? (
              <>
                {" "}
                <button
                  type="button"
                  className={styles.toggle}
                  aria-expanded={open}
                  onClick={() => setOpen((o) => !o)}
                >
                  {open ? "Show less" : "Show more"}
                </button>
              </>
            ) : null}
          </p>
        ))}
      </div>
      {action ? <div className={styles.directorActions}>{action}</div> : null}
    </>
  );
}
