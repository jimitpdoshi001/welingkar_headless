"use client";

import { useState } from "react";
import { Captcha } from "@/components/forms/Captcha";
import { useFormSubmit } from "@/lib/forms/submit-form";
import styles from "./Footer.module.scss";

/** Newsletter sign-up (Drupal webform "newsletter"), shared by both footers. */
export function FooterSubscribe({ className = "" }: { className?: string }) {
  const subscribe = useFormSubmit("newsletter", "Thank you for subscribing!");
  // The CAPTCHA appears once the visitor starts using the email box.
  const [showCaptcha, setShowCaptcha] = useState(false);

  return (
    <form className={`${styles.footerSubscribeForm} ${className}`} onSubmit={subscribe.onSubmit}>
      <input type="email" name="email" placeholder="Enter your email" aria-label="Email" required maxLength={254} autoComplete="email" onFocus={() => setShowCaptcha(true)} />
      {/* Honeypot: hidden from people, bots fill it in. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.honeypot} />

      <button className="btn primary" type="submit" disabled={subscribe.status === "sending"}>
        {subscribe.status === "sending" ? "Sending..." : "Subscribe"}
      </button>
      {showCaptcha ? (
        <div className={styles.footerCaptcha}>
          <Captcha compact />
        </div>
      ) : null}
      {subscribe.message ? (
        <p role="status" className={`${styles.formStatus} ${subscribe.status === "error" ? styles.formError : ""}`}>
          {subscribe.message}
        </p>
      ) : null}
    </form>
  );
}
