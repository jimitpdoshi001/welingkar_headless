"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Captcha } from "@/components/forms/Captcha";
import { submitForm } from "@/lib/forms/submit-form";

import styles from "./SiteForm.module.scss";

export type FormField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "select" | "file" | "date" | "number" | "radio";
  options?: string[];
  required?: boolean;
  full?: boolean;
  note?: string;
  /** Show (and require/submit) this field only when another field has one of these values. */
  showWhen?: { field: string; values: string[] };
};

export type FormConfig = {
  name: string;
  heading?: string;
  description?: string;
  fields: FormField[];
  submitLabel?: string;
  tint?: "cream" | "purple";
  /** Drupal webform id: when set, the form is sent to Drupal via /api/forms. */
  webform?: string;
};

/**
 * Native HTML form wired for Netlify Forms (works on the Netlify deploy, and
 * degrades gracefully elsewhere). File inputs use multipart encoding.
 */
export function SiteForm({ config }: { config: FormConfig }) {
  const hasFile = config.fields.some((f) => f.type === "file");
  const bgClass = config.tint === "cream" ? "bg-light-yellow" : config.tint === "purple" ? "bg-secondary" : "";
  const onDark = config.tint === "purple";
  // Current select/radio values, used only for showWhen fields.
  const [values, setValues] = useState<Record<string, string>>({});
  const track = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));
  const visible = (f: FormField) => !f.showWhen || f.showWhen.values.includes(values[f.showWhen.field] ?? "");

  // Drupal-backed forms: post via /api/forms, then show the thank-you page.
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    if (!config.webform) return; // other forms keep the native submit
    e.preventDefault();
    if (sending) return;
    const fields: Record<string, string> = {};
    new FormData(e.currentTarget).forEach((v, k) => {
      if (typeof v === "string") fields[k] = v;
    });
    fields.website = fields["bot-field"] ?? ""; // honeypot name expected by /api/forms
    setSending(true);
    setError("");
    const result = await submitForm(config.webform, fields);
    setSending(false);
    if (result.ok) router.push("/form-success");
    else setError(result.error ?? "Please try again.");
  };

  return (
    <section className={bgClass}>
      <div className={clsx("container", styles.section, onDark && styles.onDark)}>
        {config.heading ? <h2 className={styles.heading}>{config.heading}</h2> : null}
        {config.description ? <p className={styles.description}>{config.description}</p> : null}

        <form
          name={config.name}
          method="POST"
          data-netlify="true"
          data-netlify-honeypot="bot-field"
          action="/form-success"
          encType={hasFile ? "multipart/form-data" : undefined}
          onSubmit={onSubmit}
          className={styles.form}>
          <input
            type="hidden"
            name="form-name"
            value={config.name}
          />
          <p
            hidden
            aria-hidden="true">
            <label>
              Don’t fill this out: <input name="bot-field" />
            </label>
          </p>

          <div className={styles.grid}>
            {config.fields.filter(visible).map((field) => (
              <div
                key={field.name}
                className={clsx(styles.field, (field.full || field.type === "textarea") && styles.fieldFull)}>
                <label
                  htmlFor={`f-${field.name}`}
                  className={styles.label}>
                  {field.label}
                  {field.required ? <span className={styles.req}> *</span> : null}
                </label>

                {field.type === "textarea" ? (
                  <textarea
                    id={`f-${field.name}`}
                    name={field.name}
                    required={field.required}
                    rows={4}
                    className={styles.input}
                  />
                ) : field.type === "select" ? (
                  <select
                    id={`f-${field.name}`}
                    name={field.name}
                    required={field.required}
                    className={styles.input}
                    defaultValue=""
                    onChange={(e) => track(field.name, e.target.value)}>
                    <option
                      value=""
                      disabled>
                      Select…
                    </option>
                    {field.options?.map((opt) => (
                      <option
                        key={opt}
                        value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : field.type === "radio" ? (
                  <div className={styles.radioRow}>
                    {field.options?.map((opt, i) => (
                      <label
                        key={opt}
                        className={styles.radioOption}>
                        <input
                          type="radio"
                          name={field.name}
                          value={opt}
                          required={field.required && i === 0}
                          onChange={(e) => track(field.name, e.target.value)}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    id={`f-${field.name}`}
                    type={field.type}
                    name={field.name}
                    required={field.required}
                    className={clsx(styles.input, field.type === "file" && styles.fileInput)}
                  />
                )}
                {field.note ? <span className={styles.note}>{field.note}</span> : null}
              </div>
            ))}
          </div>

          {config.webform ? (
            <div className={styles.captchaRow}>
              <Captcha inputClassName={styles.input} />
            </div>
          ) : null}
          {error ? (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            className="btn accent"
            disabled={sending}>
            {sending ? "Sending..." : (config.submitLabel ?? "Submit")}
          </button>
        </form>
      </div>
    </section>
  );
}

export default SiteForm;
