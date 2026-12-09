"use client";

import { useLayoutEffect, useRef, useState } from "react";

import styles from "./ClampText.module.scss";

/** Text clamped to 2 lines with a Show more / Show less toggle; expanded text scrolls inside a capped box. */
export function ClampText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);

  // Only show the toggle when the text actually overflows 2 lines.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !open) setLong(el.scrollHeight > el.clientHeight + 1);
  }, [text, open]);

  return (
    <>
      <p
        ref={ref}
        className={open ? styles.open : styles.clamp}>
        {text}
      </p>
      {long || open ? (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}>
          {open ? "Show less" : "Show more"}
        </button>
      ) : null}
    </>
  );
}
