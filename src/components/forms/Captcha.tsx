"use client";

import { useCallback, useEffect, useState } from "react";

import styles from "./Captcha.module.scss";

/** Fired by submitForm after a failed submit: every CAPTCHA loads a new code. */
export const CAPTCHA_REFRESH_EVENT = "captcha:refresh";

/**
 * Image CAPTCHA inside a form: the code image, a "type the characters" box and a
 * reload button. Submits `captcha_answer` plus the signed `captcha_token`.
 * `compact` fits tight spots (footer).
 */
export function Captcha({ compact = false, inputClassName }: { compact?: boolean; inputClassName?: string }) {
  const [data, setData] = useState<{ image: string; token: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [answer, setAnswer] = useState("");

  // State is only set after the fetch resolves (never synchronously inside the effect).
  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/captcha", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(await res.json());
      setFailed(false);
    } catch {
      setFailed(true);
    }
    setAnswer("");
  }, []);

  useEffect(() => {
    // load() only sets state after its fetch resolves, so this does not render synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    window.addEventListener(CAPTCHA_REFRESH_EVENT, load);
    // Codes expire after 10 minutes: refresh a little before that.
    const timer = window.setInterval(load, 9 * 60 * 1000);
    return () => {
      window.removeEventListener(CAPTCHA_REFRESH_EVENT, load);
      window.clearInterval(timer);
    };
  }, [load]);

  return (
    <div className={`${styles.captcha} ${compact ? styles.compact : ""}`}>
      <div className={styles.imageRow}>
        {data ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URL from our own API, nothing to optimise
          <img src={data.image} alt="Verification code: type the characters shown" width={180} height={60} className={styles.image} />
        ) : (
          <span className={styles.placeholder}>{failed ? "Could not load the code." : "Loading..."}</span>
        )}
        <button type="button" onClick={load} className={styles.reload} aria-label="Load a new code" title="Load a new code">
          ↻
        </button>
      </div>
      <input type="hidden" name="captcha_token" value={data?.token ?? ""} />
      <input
        type="text"
        name="captcha_answer"
        value={answer}
        onChange={(e) => setAnswer(e.target.value.toUpperCase())}
        placeholder={compact ? "*Enter code" : "*Type the characters shown"}
        aria-label="Type the characters shown in the image"
        required
        maxLength={5}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className={inputClassName ?? styles.input}
      />
    </div>
  );
}
