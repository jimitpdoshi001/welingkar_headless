"use client";

import { Captcha } from "@/components/forms/Captcha";
import { useFormSubmit } from "@/lib/forms/submit-form";
import styles from "./CampusPage.module.scss";

/** Campus "Connect With Us" contact form -> Drupal webform "connect_with_us". */
export function CampusConnectForm() {
  const { status, message, onSubmit } = useFormSubmit("connect_with_us", "Thank you! We will get back to you soon.");
  return (
    <form className={styles.connectForm} onSubmit={onSubmit}>
      <div className={styles.formRow}>
        <input type="text" name="name" placeholder="Name*" className={styles.input} aria-label="Name" required maxLength={100} autoComplete="name" />
        <input type="email" name="email" placeholder="Email*" className={styles.input} aria-label="Email" required maxLength={254} autoComplete="email" />
      </div>
      <input type="text" name="message" placeholder="Message*" className={styles.input} aria-label="Message" required maxLength={2000} />
      {/* Honeypot: hidden from people, bots fill it in. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.honeypot} />
      <Captcha inputClassName={styles.input} />
      <button type="submit" className={`btn accent ${styles.reducedBtn}`} disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Submit"}
      </button>
      {message ? (
        <p role="status" className={status === "error" ? styles.formError : styles.formSuccess}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
