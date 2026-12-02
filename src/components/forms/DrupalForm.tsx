"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";

import { submitForm } from "@/lib/forms/submit-form";

/**
 * <form> that sends its named fields to a Drupal webform via /api/forms, then
 * opens the thank-you page. The fields stay server-rendered (passed as children).
 * Adds the hidden "website" honeypot and a sending state / error message.
 */
export function DrupalForm({ webform, className, errorClassName, children }: { webform: string; className?: string; errorClassName?: string; children: ReactNode }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return; // no double submits
    const fields: Record<string, string> = {};
    new FormData(e.currentTarget).forEach((v, k) => {
      if (typeof v === "string") fields[k] = v;
    });
    setSending(true);
    setError("");
    const result = await submitForm(webform, fields);
    setSending(false);
    if (result.ok) router.push("/form-success");
    else setError(result.error ?? "Please try again.");
  };

  return (
    <form onSubmit={onSubmit} className={className} aria-busy={sending}>
      {/* Honeypot: hidden from people, bots fill it in. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      {children}
      {error ? (
        <p role="alert" className={errorClassName}>
          {error}
        </p>
      ) : null}
    </form>
  );
}
