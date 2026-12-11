import { cache } from "react";

import { absoluteDrupalUrl, fetchPaginatedJsonApi } from "./jsonapi";
import type { JsonApiDocument, JsonApiResource } from "./types";
import { sanitizeCmsHtml } from "@/lib/security/sanitize-html";
import { BENGALURU_FACULTY, BENGALURU_PROGRAMS } from "@/lib/faculty/bengaluru-faculty";
import type { FacultyCategory, FacultyMember, FacultyProfile } from "./faculty";

/**
 * Drupal `faculty` nodes (JSON:API) for the faculty listing and profile pages.
 * Only Drupal data is shown; on a fetch error the pages keep their built-in content.
 */

export type FacultyCampus = "mumbai" | "bengaluru";

export type FacultyRecord = {
  id: string;
  slug: string;
  name: string;
  designation: string;
  image: string;
  categories: FacultyCategory[];
  campus: FacultyCampus | "";
  sortOrder: number;
  /** Profile tabs with sanitized HTML; empty sections are dropped. */
  sections: { id: string; title: string; html: string }[];
};

// Profile tabs, in display order.
const SECTION_FIELDS: { field: string; id: string; title: string }[] = [
  { field: "field_about", id: "about", title: "About Faculty" },
  { field: "field_teaching_and_research", id: "teaching-research", title: "Teaching & Research" },
  { field: "field_publications", id: "publications", title: "Publications" },
  { field: "field_awards_and_honor", id: "awards-honors", title: "Awards & Honors" },
  { field: "field_consulting", id: "consulting", title: "Consulting" },
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * Faculty rich text was pasted as HTML source into the editor, so it arrives
 * double-encoded (`<p>&lt;p&gt;…`). Drop the editor's own <p>/<br> wrappers,
 * decode once to recover the real markup, unwrap layout tables, then sanitize.
 */
function decodeFacultyHtml(raw: string): string {
  if (!raw.trim()) return "";
  const wasEscaped = /&lt;[a-z/]/i.test(raw);
  let html = raw;
  if (wasEscaped) {
    html = html
      .replace(/<\/?p[^>]*>|<br\s*\/?>/gi, "\n")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/&amp;/g, "&");
  }
  html = html
    // Pasted markup is sometimes broken: "<pMBA- …" (missing ">") would swallow
    // the text, and "<!-- … -->" hides it. Repair/unwrap so all content shows.
    .replace(/<p(?=[A-Z0-9•(“"'])/g, "<p>")
    .replace(/<!--|-->/g, "")
    // Word-style layout tables: keep the content, drop the grid.
    .replace(/<\/?(?:table|tbody|thead|tr|td|th|colgroup|col)\b[^>]*>/gi, "")
    .replace(/(&nbsp;\s*){2,}/g, " ")
    // Pasted <style> rules leak in as text (".liMargin { margin-bottom: 13px;}"): drop them.
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/[.#]?[a-z][\w-]*\s*\{[^{}<]*\}/gi, "")
    // "• a<br>• b" typed bullets inside one <p> -> a real list.
    .replace(/<p[^>]*>\s*(•[\s\S]*?)<\/p>/gi, (_, body: string) => {
      const items = body
        .split(/<br\s*\/?>/i)
        .map((t) => t.replace(/^\s*•\s*/, "").trim())
        .filter(Boolean);
      return `<ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul>`;
    })
    .replace(/<p[^>]*>\s*<\/p>/gi, "");
  // Whole section wrapped in one bullet (<ul><li>…</li></ul>): drop the wrapper.
  const wrapped = html.match(/^\s*<ul[^>]*>\s*<li[^>]*>([\s\S]*)<\/li>\s*<\/ul>\s*$/i);
  if (wrapped && !/<li\b/i.test(wrapped[1]) && /<p\b/i.test(wrapped[1])) html = wrapped[1];
  const clean = sanitizeCmsHtml(html).trim();
  // Nothing readable left (e.g. only empty tags).
  return clean.replace(/<[^>]*>|&nbsp;|\s/g, "") ? clean : "";
}

function relIds(node: JsonApiResource, field: string): { type: string; id: string }[] {
  const data = node.relationships?.[field]?.data;
  return Array.isArray(data) ? data : data ? [data] : [];
}

// Drupal list keys whose label is not a plain title-case of the key.
const CATEGORY_LABELS: Record<string, string> = { pgdm: "PGDM", pgdlp: "PGDLP", e_business: "E-Business" };

/** List key -> display label, e.g. "media_and_entertainment" -> "Media and Entertainment". */
function categoryLabel(key: string): string {
  if (CATEGORY_LABELS[key]) return CATEGORY_LABELS[key];
  return key
    .split("_")
    .filter(Boolean)
    .map((word) => (word === "and" ? word : word[0].toUpperCase() + word.slice(1)))
    .join(" ");
}

function campusOf(name: string): FacultyCampus | "" {
  if (/mumbai/i.test(name)) return "mumbai";
  if (/beng|banga/i.test(name)) return "bengaluru";
  return "";
}

/** All published faculty, sorted by field_sort_order then name. Null on fetch error. */
export const getFacultyDirectory = cache(async (): Promise<FacultyRecord[] | null> => {
  let doc: JsonApiDocument;
  try {
    doc = await fetchPaginatedJsonApi(
      "/node/faculty",
      {
        "filter[status]": "1",
        // Category and location are list fields on the node (not taxonomy terms).
        include: "field_thumbnail",
      },
      50,
    );
  } catch (error) {
    console.error("faculty fetch failed", error instanceof Error ? error.message : error);
    return null;
  }

  const included = new Map((doc.included ?? []).map((r) => [`${r.type}:${r.id}`, r]));
  const nodes = (Array.isArray(doc.data) ? doc.data : doc.data ? [doc.data] : []) as JsonApiResource[];
  const used = new Set<string>();

  const records = nodes.map((node): FacultyRecord => {
    const a = node.attributes as Record<string, unknown>;
    const name = str(a.title);
    let slug = slugify(name) || node.id;
    for (let n = 2; used.has(slug); n += 1) slug = `${slugify(name)}-${n}`;
    used.add(slug);

    const categoryKeys = Array.isArray(a.field_faculty_category) ? a.field_faculty_category : [];
    const categories = categoryKeys
      .map((key) => str(key))
      .filter(Boolean)
      .map((key) => ({ id: key, name: categoryLabel(key), slug: slugify(key) }));
    const thumb = relIds(node, "field_thumbnail").map((ref) => included.get(`${ref.type}:${ref.id}`))[0];
    const thumbUrl = (thumb?.attributes.uri as { url?: string } | undefined)?.url;

    return {
      id: node.id,
      slug,
      name,
      designation: str(a.field_designation),
      image: absoluteDrupalUrl(thumbUrl) ?? "",
      categories,
      campus: campusOf(str(a.field_location)),
      sortOrder: Number.isFinite(Number(a.field_sort_order)) && a.field_sort_order !== null ? Number(a.field_sort_order) : Number.MAX_SAFE_INTEGER,
      sections: SECTION_FIELDS.map((s) => ({
        id: s.id,
        title: s.title,
        html: decodeFacultyHtml(str((a[s.field] as { value?: string } | null)?.value)),
      })).filter((s) => s.html),
    };
  });

  return records
    .filter((r) => r.name)
    .sort((x, y) => x.sortOrder - y.sortOrder || x.name.localeCompare(y.name));
});



/**
 * Grid data for one campus: tabs (only categories with members) and members.
 * Returns null on fetch error so the page can keep its built-in content.
 */
export async function getCampusFacultyGrid(
  campus: FacultyCampus,
  /** Campus Mumbai page: "Faculty" tab split by designation (see ROLE_TABS). */
  options: { roleTabs?: boolean; programOrder?: boolean } = {},
): Promise<{ categories: FacultyCategory[]; members: FacultyMember[] } | null> {
  const all = await getFacultyDirectory();
  if (!all) return null;

  if (campus === "bengaluru") return bengaluruGrid(all, options.roleTabs, options.programOrder);

  const records = all.filter((r) => r.campus === campus);
  // Tabs: Deans, Associate Deans & Heads, Faculty + the 8 programs (dropdown), in
  // this order and with these names; other subject categories are left out.
  const tabs = options.roleTabs
    ? MUMBAI_TABS.flatMap((tab) => (tab.slug === "faculty" ? ROLE_TABS.filter((t) => t.slug !== "associate-deans").map(({ slug, name }) => ({ slug, name })) : [tab]))
    : MUMBAI_TABS;
  const members: FacultyMember[] = records.map((r) => {
    // An "Associate Dean" belongs under Associate Deans & Heads only, even if
    // Drupal also tags them as Deans.
    const associate = /associate\s+dean/i.test(r.designation);
    let slugs = r.categories.map((c) => c.slug).filter((slug) => !(associate && slug === "deans"));
    if (options.roleTabs) {
      // Role tabs come from the designation; the generic "faculty" tag is dropped.
      const roles = ROLE_TABS.filter((t) => t.match.test(r.designation)).map((t) => t.slug);
      // Library also takes anyone Drupal tags "librarian" (e.g. "Head - Learning Resource Centre").
      if (slugs.includes("librarian") && !roles.includes("role-librarian")) roles.push("role-librarian");
      slugs = [...slugs.filter((slug) => slug !== "faculty" && slug !== "librarian"), ...roles];
    }
    return {
    id: r.id,
    name: r.name,
    designation: r.designation,
    categorySlug: slugs[0] ?? "",
    categorySlugs: slugs,
    image: r.image,
    imageAlt: r.name,
    link: `/profile/${r.slug}`,
    };
  });
  // Only tabs that have people, in the fixed order above.
  const present = new Set(members.flatMap((m) => m.categorySlugs ?? []));
  const categories = tabs.filter((tab) => present.has(tab.slug)).map((tab) => ({ id: tab.slug, ...tab }));
  return { categories, members };
}

// Campus Mumbai faculty section: these replace the "Faculty" tab, matched on
// the designation (e.g. "Assistant Professor - Operations", "Deputy Librarian").
const ROLE_TABS: { slug: string; name: string; match: RegExp }[] = [
  // Site-wide order: Associate Professor before Assistant Professor.
  { slug: "associate-professor", name: "Associate Professor", match: /associate\s+professor/i },
  { slug: "assistant-professor", name: "Assistant Professor", match: /assistant\s+professor/i },
  { slug: "registrar", name: "Registrar", match: /registrar/i },
  // Full Professors (e.g. "Professor - Finance", "Professor & Program Head - Retail") join
  // "Professor and Senior Professor" (associate-deans), placed before the role tabs.
  { slug: "associate-deans", name: "Professor and Senior Professor", match: /(?<!(assistant|associate)\s+)\bprofessor\b/i },
  { slug: "role-librarian", name: "Library", match: /librarian/i },
];

/** Deans / Associate Deans / Faculty from a designation (Bengaluru sheet rule). */
function roleTab(designation: string): "deans" | "associate-deans" | "faculty" {
  if (/associate\s+dean/i.test(designation)) return "associate-deans";
  if (/\bdean\b/i.test(designation)) return "deans";
  return "faculty";
}

// Mumbai faculty page tabs: Drupal category slug -> label, in display order.
const MUMBAI_TABS: { slug: string; name: string }[] = [
  { slug: "deans", name: "Dean" },
  { slug: "associate-deans", name: "Professor and Senior Professor" },
  { slug: "faculty", name: "Faculty" },
  { slug: "pgdm", name: "PGDM" },
  { slug: "business-design", name: "Business Design" },
  { slug: "e-business", name: "eBusiness" },
  { slug: "healthcare", name: "HCM" },
  { slug: "media-and-entertainment", name: "Media and Entertainment" },
  { slug: "business-analytics", name: "Research & Business Analytics" },
  { slug: "retail", name: "Retail" },
  { slug: "rural-management", name: "Rural Management" },
];

// Drupal faculty category -> Bengaluru program (for people not in the sheet).
const DRUPAL_CATEGORY_TO_PROGRAM: Record<string, string> = {
  pgdm: "pgdm",
  "business-analytics": "pgdm-rba",
  "business-design": "pgdm-bdi",
  "e-business": "pgdm-e-business",
  librarian: "librarian",
};

/** Bengaluru Deans then other faculty, in the order the client set for the campus page (names as in Drupal). */
const BENGALURU_DEAN_ORDER = [
  "Prof. Savitha G R",
  "Prof. Jai Raj Nair",
  "Mr. Prakash Unakal",
  "Dr. RA Dakshina Murthy",
  "Prof. D N Murthy",
  "Prof. Anuradha Mahesh",
  "Prof. Hema Doreswamay",
  "Prof. Sonia Mehrotra",
  // Other faculty, in the client's sequence (Professor_and_Associate_Assistant_list.xlsx, 11 Dec).
  "Prof. Preetha Chandran",
  "Dr.Anita Santhosh Pillai",
  "Prof.Jyoti Pant",
  "Dr. T Viswanathan",
  "Dr.Santosh Rupa Jaladi",
  "Dr.Kiran G",
  "Dr. John Ben Prince",
  "Dr.Priyanka Sharma",
  "Dr. Manoharan S",
  "Dr. Alok Chakravarty",
  "Dr. Rangappa Yaraddi",
  "Dr.Asha Mathew",
  "Dr. Ishani Chakraborty",
  "Dr.Alex Nero",
  "Dr.Radhika Uttam",
  "Mr.Ragesh TS",
  "Dr Madhav Murthy",
  "Dr. P. Madhan Kumar",
  "Mr. Sridhar Chakravarthi Mulakaluri",
  "Mr. Satish K V",
  "Mr.Ramanath Krishnamoorthy",
  "Mr. Navarun Bhattacharjee",
  "Ms.Srija Bose",
  "Mr.Rajakumar A",
];

/**
 * Bengaluru grid from the approved sheet: only listed people, in sheet order.
 * Tabs: Deans / Associate Deans / Faculty by designation (the Librarian sits only
 * in the Librarian entry); Specialization dropdown = the person's program.
 */
function bengaluruGrid(all: FacultyRecord[], roleTabs = false, programOrder = false): { categories: FacultyCategory[]; members: FacultyMember[] } {
  // Match on letters only, so editor fixes like "Dr.X" -> "Dr. X" keep matching.
  const nameKey = (name: string) => name.toLowerCase().replace(/[^a-z]/g, "");
  const byTitle = new Map(all.filter((r) => r.campus === "bengaluru").map((r) => [nameKey(r.name), r]));
  const members: FacultyMember[] = [];
  for (const row of BENGALURU_FACULTY) {
    const r = byTitle.get(nameKey(row.drupalTitle));
    if (!r) continue; // entry unpublished / renamed in Drupal
    const slugs = row.program === "librarian" ? ["librarian"] : [roleTab(row.designation), row.program];
    members.push({
      id: r.id,
      name: r.name,
      designation: r.designation,
      categorySlug: slugs[0],
      categorySlugs: slugs,
      image: r.image,
      imageAlt: r.name,
      link: `/profile/${r.slug}`,
    });
  }
  // Bengaluru faculty in Drupal but not in the sheet: shown after the sheet's
  // people under Faculty, with a Specialization from their Drupal category when
  // it matches one of the Bengaluru programs.
  const listed = new Set(BENGALURU_FACULTY.map((row) => nameKey(row.drupalTitle)));
  for (const r of byTitle.values()) {
    if (listed.has(nameKey(r.name))) continue;
    const program = r.categories.map((c) => DRUPAL_CATEGORY_TO_PROGRAM[c.slug]).find(Boolean);
    const role = program === "librarian" ? null : roleTab(r.designation);
    const slugs = [role, program].filter((slug): slug is string => Boolean(slug));
    members.push({
      id: r.id,
      name: r.name,
      designation: r.designation,
      categorySlug: slugs[0] ?? "faculty",
      categorySlugs: slugs.length ? slugs : ["faculty"],
      image: r.image,
      imageAlt: r.name,
      link: `/profile/${r.slug}`,
    });
  }

  if (roleTabs) {
    // Same tabs as Mumbai: "Faculty" is split by designation (Assistant / Associate
    // Professor, Registrar, Library); the librarian moves to the Library tab.
    for (const m of members) {
      const roles = ROLE_TABS.filter((t) => t.match.test(m.designation)).map((t) => t.slug);
      // Librarian entries stay in Library even when the designation doesn't say "librarian".
      if (m.categorySlugs?.includes("librarian") && !roles.includes("role-librarian")) roles.push("role-librarian");
      const slugs = [...(m.categorySlugs ?? []).filter((slug) => slug !== "faculty" && slug !== "librarian"), ...roles];
      m.categorySlugs = slugs;
      m.categorySlug = slugs[0] ?? "";
    }
  }
  // Campus page: same order as the program pages' "Program Faculty" (designation, then Drupal directory order).
  const pos = new Map(all.map((r, i) => [r.id, i]));
  if (programOrder) members.sort((a, b) => designationRank(a.designation) - designationRank(b.designation) || (pos.get(a.id) ?? 0) - (pos.get(b.id) ?? 0));
  // Campus page: Deans (9 Dec) then other faculty (11 Dec) in the client's sequence; anyone not listed keeps the order above.
  if (programOrder) {
    const deanPos = new Map(BENGALURU_DEAN_ORDER.map((name, i) => [nameKey(name), i]));
    const rank = (m: FacultyMember) => deanPos.get(nameKey(m.name)) ?? BENGALURU_DEAN_ORDER.length;
    members.sort((a, b) => rank(a) - rank(b)); // stable: ties keep their order
  }
  const used = new Set(members.flatMap((m) => m.categorySlugs ?? []));
  const categories: FacultyCategory[] = [
    { id: "deans", name: "Dean", slug: "deans" },
    { id: "associate-deans", name: "Professor and Senior Professor", slug: "associate-deans" },
    ...(roleTabs
      ? ROLE_TABS.filter((t) => t.slug !== "associate-deans").map(({ slug, name }) => ({ id: slug, name, slug }))
      : [{ id: "faculty", name: "Faculty", slug: "faculty" }]),
    ...BENGALURU_PROGRAMS.map((p) => ({ id: p.slug, name: p.name, slug: p.slug })),
  ].filter((c) => used.has(c.slug)); // no empty tabs
  return { categories, members };
}

/**
 * Name key for matching the live site's profile slugs to ours: honorifics
 * (dr, prof, mr, ms, mrs, ca, cs, smt, shri), a trailing "-0" copy marker and
 * all non-letters are dropped, e.g. "drpayal-sanan" and "dr-payal-sanan" ->
 * "payalsanan", "prof-dr-kaustubh-dhargalkar" -> "kaustubhdhargalkar".
 */
function profileKey(slug: string): string {
  return decodeURIComponent(slug)
    .toLowerCase()
    .replace(/-\d+$/, "")
    .replace(/^((prof|dr|mr|ms|mrs|ca|cs|smt|shri)[.\s-]*)+/, "")
    .replace(/[^a-z]/g, "");
}

/** Profile page data for one faculty slug (ours, or the live site's form). */
export async function getFacultyProfile(slug: string): Promise<FacultyProfile | null> {
  const all = await getFacultyDirectory();
  const key = profileKey(slug);
  const r = all?.find((f) => f.slug === slug) ?? all?.find((f) => profileKey(f.slug) === key);
  if (!r) return null;
  return {
    name: r.name,
    designation: r.designation,
    body: "",
    image: r.image,
    imageAlt: r.name,
    backHref: r.campus === "bengaluru" ? "/about-us/faculty/bengaluru" : "/about-us/faculty",
    tabs: r.sections.map((s) => ({ id: s.id, title: s.title, blocks: [], html: s.html })),
  };
}

/**
 * Program page "Program Faculty": live Faculty API entries for one campus and
 * Drupal faculty category (published only, Drupal sort order). Faculty without
 * a photo are skipped (the card is a portrait).
 */
export async function getProgramFacultyPeople(
  campus: FacultyCampus,
  category: string,
): Promise<{ id: string; name: string; title: string; image: string }[]> {
  const all = await getFacultyDirectory();
  if (!all) return [];
  return all
    .filter((r) => r.campus === campus && r.image && r.categories.some((c) => c.slug === category))
    .map((r) => ({ id: r.id, name: r.name, title: r.designation, image: r.image }))
    .sort((a, b) => designationRank(a.title) - designationRank(b.title)); // stable: keeps order within a group
}

/** Program Faculty order: Deans, Professors, Associate Professors, Assistant Professors, everyone else. */
function designationRank(designation: string): number {
  const d = designation.toLowerCase();
  if (d.includes("dean")) return 0;
  if (d.includes("assistant professor")) return 3;
  if (d.includes("associate professor")) return 2;
  if (d.includes("professor")) return 1;
  return 4;
}

/**
 * Profile URL and current Drupal photo for a faculty name (titles/punctuation
 * ignored), so director sections always show the photo editors uploaded.
 */
export async function facultyPerson(name: string): Promise<{ href?: string; image?: string }> {
  const key = (n: string) => n.toLowerCase().replace(/\b(prof|dr|mr|mrs|ms)\b\.?/g, " ").replace(/[^a-z]/g, "");
  const all = await getFacultyDirectory();
  const match = all?.find((r) => key(r.name) === key(name));
  return match ? { href: `/profile/${match.slug}`, image: match.image || undefined } : {};
}
