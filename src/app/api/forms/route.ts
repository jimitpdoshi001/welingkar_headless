import { NextResponse } from "next/server";
import { verifyCaptcha } from "@/lib/captcha/captcha";
import { drupalConfig } from "@/lib/drupal/config";

/**
 * Website forms -> Drupal Webform REST (/webform_rest/submit).
 * The browser never calls Drupal directly: this route allowlists the forms and
 * their fields, validates and trims input, blocks bots (honeypot) and floods
 * (per-IP rate limit), rejects cross-site posts (CSRF) and checks the image CAPTCHA.
 */

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

const PHONE = /^\+?[\d\s-]{7,20}$/;

// Allowed forms: Drupal webform id -> field -> max length. A leading "?" marks an optional field.
const FORMS: Record<string, Record<string, number>> = {
  newsletter: { email: 254 },
  connect_with_us: { name: 100, email: 254, message: 2000 },
  enquire_now: { name: 100, mobile_number: 20, email: 254, "?organisation": 150, "?designation": 150, "?qualification": 150, program: 150, "?campus": 20 },
  grievance_redressal: { name: 100, contact: 20, email: 254, campus: 20, "?you_are": 50, subject: 50, message: 2000 },
};

// Best-effort flood guard: 5 posts per IP per 10 minutes (per server instance).
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return recent.length > LIMIT;
}

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  // CSRF: only accept posts sent from this site's own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail("Invalid request.", 403);

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return fail("Too many attempts. Please try again later.", 429);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request.");
  }

  const formId = typeof body.form === "string" ? body.form : "";
  const spec = FORMS[formId];
  if (!spec) return fail("Unknown form.");

  // Honeypot: a hidden "website" field people never fill in. Pretend success to bots.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

  // Copy only the allowlisted fields, trimmed; strip control characters.
  const data: Record<string, string> = { webform_id: formId };
  for (const [key, max] of Object.entries(spec)) {
    const optional = key.startsWith("?");
    const field = optional ? key.slice(1) : key;
    const raw = body[field];
    const value = typeof raw === "string" ? raw.replace(/[\u0000-\u001F\u007F]/g, " ").trim() : "";
    if (!value) {
      if (optional) continue;
      return fail("Please fill in all required fields.");
    }
    if (value.length > max) return fail(`The ${field} is too long.`);
    data[field] = value;
  }
  if (!EMAIL.test(data.email)) return fail("Please enter a valid email address.");
  const phone = data.mobile_number ?? data.contact; // phone field name differs per webform
  if (phone && !PHONE.test(phone)) return fail("Please enter a valid mobile number.");
  // Campus (Enquire Now for Full Time / Executive, Grievance): one of the two campuses.
  if (data.campus && !["Mumbai", "Bengaluru"].includes(data.campus)) return fail("Please choose a valid campus.");

  // Image CAPTCHA (checked last, as a solved code is single-use).
  if (!verifyCaptcha(body.captcha_token, body.captcha_answer)) return fail("Incorrect verification code. Please try the new code.");

  try {
    const res = await fetch(`${drupalConfig.baseUrl}/webform_rest/submit?_format=json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const json = (await res.json().catch(() => null)) as { sid?: string } | null;
    // Webform REST returns { sid } on success, { message, error } on validation errors.
    if (!res.ok || !json?.sid) return fail("Sorry, we could not submit the form. Please try again.", 502);
    return NextResponse.json({ ok: true });
  } catch {
    return fail("Sorry, we could not submit the form. Please try again.", 502);
  }
}
