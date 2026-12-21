import { clearDrupalSession, getAuthHeaders } from "./auth";
import { DRUPAL_FETCH_TIMEOUT_MS, drupalConfig } from "./config";
import type { JsonApiDocument, JsonApiResource } from "./types";
import { fixProgramsSpelling } from "@/lib/content-overrides";

export function jsonApiUrl(path: string, params?: Record<string, string>): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${drupalConfig.jsonApiPrefix}${normalized}`, drupalConfig.baseUrl);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
  }

  return url.toString();
}

type FetchOptions = RequestInit & {
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
};

// Stage Drupal sometimes answers 5xx (or drops the connection) under build load; retry those
// a few times with a short backoff so one flaky response can't fail the whole build.
const SERVER_RETRIES = 3;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestJsonApi(url: string, init?: FetchOptions, retry = true, attempt = 0): Promise<Response> {
  const authHeaders = await getAuthHeaders();
  let response: Response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(DRUPAL_FETCH_TIMEOUT_MS),
      ...init,
      headers: {
        Accept: "application/vnd.api+json",
        ...authHeaders,
        ...init?.headers,
      },
      next: {
        revalidate: 300,
        ...init?.next,
      },
    });
  } catch (error) {
    // Network error: retry, then give up with the original error.
    if (attempt < SERVER_RETRIES) {
      await wait(500 * 2 ** attempt);
      return requestJsonApi(url, init, retry, attempt + 1);
    }
    throw error;
  }

  if (response.status >= 500 && attempt < SERVER_RETRIES) {
    await wait(500 * 2 ** attempt);
    return requestJsonApi(url, init, retry, attempt + 1);
  }

  if (retry && (response.status === 401 || response.status === 403)) {
    clearDrupalSession();
    return requestJsonApi(url, init, false, attempt);
  }

  return response;
}

export async function fetchJsonApi<T extends JsonApiResource>(path: string, params?: Record<string, string>, init?: FetchOptions): Promise<JsonApiDocument<T>> {
  const url = jsonApiUrl(path, params);
  const response = await requestJsonApi(url, init);

  if (!response.ok) {
    console.error("JSON:API request failed", response.status);

    throw new Error(`JSON:API request failed (${response.status}).`);
  }

  // Display-text spelling fix (Programmes -> Programs); links are untouched.
  return fixProgramsSpelling((await response.json()) as JsonApiDocument<T>);
}

export async function fetchPaginatedJsonApi<T extends JsonApiResource>(
  path: string,
  params?: Record<string, string>,
  pageSize = 5,
  maxPages = 50,
  init?: FetchOptions,
): Promise<JsonApiDocument<T>> {
  let offset = 0;
  let pageCount = 0;
  const allData: T[] = [];
  const includedMap = new Map<string, JsonApiResource>();

  while (pageCount < maxPages) {
    pageCount += 1;
    const pageParams = {
      ...params,
      "page[offset]": String(offset),
      "page[limit]": String(pageSize),
    };

    const doc = await fetchJsonApi<T>(path, pageParams, init);
    const dataItems = Array.isArray(doc.data) ? doc.data : doc.data ? [doc.data] : [];

    if (dataItems.length === 0) break;

    allData.push(...dataItems);

    if (doc.included) {
      for (const item of doc.included) {
        includedMap.set(item.id, item);
      }
    }

    if (dataItems.length < pageSize) break;

    offset += pageSize;
  }

  return {
    data: allData as unknown as T,
    included: Array.from(includedMap.values()),
  };
}

export function getIncludedResources(document: JsonApiDocument, type?: string): JsonApiResource[] {
  const included = document.included ?? [];
  if (!type) return included;
  return included.filter((resource) => resource.type === type);
}

export function absoluteDrupalUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${drupalConfig.baseUrl}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}
