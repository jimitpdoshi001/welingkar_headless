import { useState, type FormEvent } from "react";
import { CAPTCHA_REFRESH_EVENT } from "@/components/forms/Captcha";

/** Client helper: posts a website form to /api/forms (which forwards it to Drupal). */
export type FormResult = { ok: boolean; error?: string };

export async function submitForm(form: string, fields: Record<string, string>): Promise<FormResult> {
  try {
    const res = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, form }),
    });
    const json = (await res.json().catch(() => null)) as FormResult | null;
    const result = json ?? { ok: false, error: "Sorry, something went wrong. Please try again." };
    // A CAPTCHA code is single-use: load a new one after any failed attempt.
    if (!result.ok) window.dispatchEvent(new Event(CAPTCHA_REFRESH_EVENT));
    return result;
  } catch {
    window.dispatchEvent(new Event(CAPTCHA_REFRESH_EVENT));
    return { ok: false, error: "Network error. Please check your connection and try again." };
  }
}

/**
 * Form submit handler + status for a website form. Reads the named inputs from the
 * <form> (plus the hidden "website" honeypot) and resets the form on success.
 */
export function useFormSubmit(form: string, successMessage: string) {
  const [state, setState] = useState<{ status: "idle" | "sending" | "done" | "error"; message: string }>({ status: "idle", message: "" });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.status === "sending") return; // no double submits
    const el = e.currentTarget;
    const fields: Record<string, string> = {};
    new FormData(el).forEach((v, k) => {
      if (typeof v === "string") fields[k] = v;
    });
    setState({ status: "sending", message: "" });
    const result = await submitForm(form, fields);
    if (result.ok) {
      el.reset();
      window.dispatchEvent(new Event(CAPTCHA_REFRESH_EVENT)); // used code: load a new one
    }
    setState(result.ok ? { status: "done", message: successMessage } : { status: "error", message: result.error ?? "Please try again." });
  };

  return { ...state, onSubmit };
}
