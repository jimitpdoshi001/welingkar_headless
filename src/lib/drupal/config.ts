const trimSlash = (value: string) => value.replace(/\/+$/, "");

export const drupalConfig = {
  baseUrl: trimSlash(process.env.DRUPAL_BASE_URL ?? "https://stage.welingkar.org"),
  jsonApiPrefix: process.env.DRUPAL_JSONAPI_PREFIX ?? "/jsonapi",
  graphqlPath: process.env.DRUPAL_GRAPHQL_PATH ?? "/graphql",
  /** Path alias also accepted for the site home (allpage titled "homepage"). */
  homepageAlias: process.env.DRUPAL_HOMEPAGE_ALIAS ?? "/homepage",
  username: process.env.DRUPAL_USERNAME,
  password: process.env.DRUPAL_PASSWORD,
} as const;

/**
 * Max wait for one Drupal request. A hung connection (seen on AWS builds) then
 * fails fast and the caller retries or falls back, instead of blocking forever.
 */
export const DRUPAL_FETCH_TIMEOUT_MS = 15_000;

/**
 * Node bundles fetched from Drupal.
 * Site pages use `allpage`; the page titled "homepage" is served at `/`.
 * News articles use `newsroom` and are served at `/newsroom/[title-slug]`.
 */
export const NODE_BUNDLES = ["allpage", "blogs"] as const;

export type NodeBundle = (typeof NODE_BUNDLES)[number];
