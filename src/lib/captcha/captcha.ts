import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/**
 * Self-hosted image CAPTCHA (server only).
 * - The image is an SVG drawn with jittered strokes (no <text>), so the answer is
 *   not readable from the markup.
 * - The answer never leaves the server: the browser only gets a signed token
 *   (expiry + nonce + HMAC of the answer), verified on submit. Tokens are single-use.
 * Needs the CAPTCHA_SECRET environment variable (32+ characters).
 */

const SECRET = process.env.CAPTCHA_SECRET ?? "";
const TTL_MS = 10 * 60 * 1000;
const LENGTH = 5;

// Unambiguous characters only (no 0/O, 1/I/L, 9/Q).
const CHARS = "ABCDEFGHJKMNPRSTUVWXYZ2345678";

/**
 * Minimal stroke font on a 4 x 6 grid: each glyph is a list of polylines,
 * each polyline a list of [x, y] points.
 */
const GLYPHS: Record<string, number[][][]> = {
  A: [[[0, 6], [2, 0], [4, 6]], [[1, 4], [3, 4]]],
  B: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[0, 0], [3, 0], [4, 1], [4, 2], [3, 3]]],
  C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
  D: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 1], [3, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  P: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]]],
  R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]],
  S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 3], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
  "2": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]]],
  "3": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]], [[1, 3], [3, 3]]],
  "4": [[[3, 6], [3, 0], [0, 4], [4, 4]]],
  "5": [[[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
  "6": [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]],
  "7": [[[0, 0], [4, 0], [1, 6]]],
  "8": [[[1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3]]],
};

export const captchaConfigured = () => SECRET.length >= 32;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const sign = (payload: string) => createHmac("sha256", SECRET).update(payload).digest("base64url");

/** Draws the answer as an SVG: per-character scale, rotation and jitter, plus noise. */
function drawSvg(answer: string): string {
  const W = 180;
  const H = 60;
  const parts: string[] = [];
  // Noise: curves across the image.
  for (let i = 0; i < 5; i++) {
    parts.push(`<path d="M${rand(0, 20).toFixed(1)} ${rand(5, 55).toFixed(1)} Q${rand(40, 140).toFixed(1)} ${rand(0, 60).toFixed(1)} ${rand(160, 180).toFixed(1)} ${rand(5, 55).toFixed(1)}" stroke="hsl(${randomInt(0, 360)},40%,60%)" stroke-width="${rand(1, 2).toFixed(1)}" fill="none"/>`);
  }
  [...answer].forEach((ch, i) => {
    const scale = rand(5.2, 6.4); // px per grid unit
    const angle = rand(-18, 18);
    const x = 14 + i * 32 + rand(-3, 3);
    const y = 10 + rand(-4, 4);
    const d = GLYPHS[ch]
      .map((line) => "M" + line.map(([px, py]) => `${(px + rand(-0.25, 0.25)).toFixed(2)} ${(py + rand(-0.25, 0.25)).toFixed(2)}`).join(" L"))
      .join(" ");
    parts.push(
      `<path d="${d}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)} 12 18) scale(${scale.toFixed(2)})" stroke="hsl(${randomInt(200, 280)},45%,${randomInt(20, 35)}%)" stroke-width="${(2.6 / scale).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    );
  });
  // Noise dots.
  for (let i = 0; i < 30; i++) parts.push(`<circle cx="${rand(0, W).toFixed(1)}" cy="${rand(0, H).toFixed(1)}" r="${rand(0.6, 1.6).toFixed(1)}" fill="hsl(${randomInt(0, 360)},30%,55%)"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#f4f1ea"/>${parts.join("")}</svg>`;
}

/** New challenge: the image (data URL) and its signed token. */
export function createCaptcha(): { image: string; token: string } {
  const answer = Array.from({ length: LENGTH }, () => CHARS[randomInt(CHARS.length)]).join("");
  const exp = Date.now() + TTL_MS;
  const nonce = randomBytes(12).toString("base64url");
  const token = `${exp}.${nonce}.${sign(`${exp}.${nonce}.${answer}`)}`;
  return { image: `data:image/svg+xml;base64,${Buffer.from(drawSvg(answer)).toString("base64")}`, token };
}

// Used tokens (best effort, per server instance) so one solved image can't be replayed.
const used = new Map<string, number>();

/** True when the answer matches the token, the token is unexpired and unused. */
export function verifyCaptcha(token: unknown, answer: unknown): boolean {
  if (!captchaConfigured() || typeof token !== "string" || typeof answer !== "string") return false;
  const [expStr, nonce, mac] = token.split(".");
  const exp = Number(expStr);
  if (!exp || !nonce || !mac || exp < Date.now() || used.has(nonce)) return false;
  const expected = Buffer.from(sign(`${exp}.${nonce}.${answer.trim().toUpperCase()}`));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  // Mark used; drop expired entries so the map stays small.
  const now = Date.now();
  for (const [n, e] of used) if (e < now) used.delete(n);
  used.set(nonce, exp);
  return true;
}
