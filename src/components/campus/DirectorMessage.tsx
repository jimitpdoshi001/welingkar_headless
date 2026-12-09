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
  // Top-level blocks: paragraphs, lists and headings (lists/headings are kept whole).
  const paras = html.match(/<(p|ul|ol|h[1-6])\b[\s\S]*?<\/\1>/gi) ?? [`<p>${html}</p>`];
  // Keep whole blocks while they fit the budget; cut the first paragraph that overflows (as plain text).
  const collapsedParas: string[] = [];
  let left = wordBudget;
  for (const p of paras) {
    const w = words(p);
    if (w.length <= left) {
      collapsedParas.push(p);
      left -= w.length;
      continue;
    }
    if (left > 10 && /^<p\b/i.test(p))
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
  const toggle = (
    <button
      type="button"
      className={styles.toggle}
      aria-expanded={open}
      onClick={() => setOpen((o) => !o)}
    >
      {open ? "Show less" : "Show more"}
    </button>
  );

  return (
    <>
      <div className={className}>
        {shown.map((p, i) => {
          const last = long && i === shown.length - 1;
          // Lists and headings render as-is; the toggle then goes in its own line below.
          if (!/^<p\b/i.test(p))
            return (
              <div key={i}>
                <div dangerouslySetInnerHTML={{ __html: p }} />
                {last ? <p>{toggle}</p> : null}
              </div>
            );
          return (
            <p key={i}>
              <span dangerouslySetInnerHTML={{ __html: inner(p) }} />
              {/* Show more / Show less sits at the end of the last visible paragraph. */}
              {last ? <> {toggle}</> : null}
            </p>
          );
        })}
      </div>
      {action ? <div className={styles.directorActions}>{action}</div> : null}
    </>
  );
}
