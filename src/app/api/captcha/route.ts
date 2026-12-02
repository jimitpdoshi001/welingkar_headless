import { NextResponse } from "next/server";
import { captchaConfigured, createCaptcha } from "@/lib/captcha/captcha";

export const dynamic = "force-dynamic";

/** New CAPTCHA image + signed token for the website forms (never cached). */
export function GET() {
  if (!captchaConfigured()) return NextResponse.json({ error: "Verification is unavailable." }, { status: 503 });
  return NextResponse.json(createCaptcha(), { headers: { "Cache-Control": "no-store" } });
}
