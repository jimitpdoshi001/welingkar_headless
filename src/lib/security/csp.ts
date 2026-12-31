/**
 * Content Security Policy, built per request so each page gets a fresh nonce (VAPT 1.4).
 * Scripts run only if they carry the nonce ('strict-dynamic' lets those scripts load
 * Next.js chunks). style-src keeps 'unsafe-inline': inline style attributes cannot use nonces.
 */
const drupalHostname = (() => {
  try {
    return new URL(process.env.DRUPAL_BASE_URL || "https://stage.welingkar.org").hostname;
  } catch {
    return "stage.welingkar.org";
  }
})();

export function buildCsp(nonce: string, isDev: boolean): string {
  return `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""};
    style-src 'self' 'unsafe-inline';
    img-src 'self' blob: data: https://${drupalHostname} https://welinkar.org https://www.welingkar.org https://i.ytimg.com https://img.youtube.com https://images.unsplash.com;
    font-src 'self';
    connect-src 'self';
    media-src 'self' https://${drupalHostname};
    frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.google.com https://maps.google.com;
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'self';
    worker-src 'self' blob:;
    manifest-src 'self';
    ${isDev ? "" : "upgrade-insecure-requests;"}
  `
    .replace(/\s{2,}/g, " ")
    .trim();
}
