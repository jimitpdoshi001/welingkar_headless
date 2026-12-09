import { CORPORATE, type CorporateData, type CorporatePanel } from "@/lib/corporate/corporate-data";
import { getNodeReader, or } from "../node-page";
import { absoluteDrupalUrl } from "../jsonapi";
import { sanitizeCmsHtml } from "@/lib/security/sanitize-html";

const INCLUDE = [
  "field_banner",
  "field_banner.field_desktop",
  "field_banner.field_desktop.field_media_image",
  "field_desktop_image",
  "field_overview_image",
  "field_our_recruiters_logo",
  "field_placements_data",
  "field_student_profile_data",
  "field_student_profile_data.field_data",
  "field_placement_stats_data",
];

/**
 * Raw HTML of a text field (not r.paras, which strips tags) so mailto:/tel: links
 * survive. Rendered through SafeHtml, which sanitizes it.
 */
function rawHtml(entity: { attributes: Record<string, unknown> } | undefined, field: string): string {
  const v = entity?.attributes[field];
  return (typeof v === "string" ? v : ((v as { value?: string } | null)?.value ?? "")).trim();
}

/** First link to a .pdf in Drupal rich text, made absolute ("" if none). */
function pdfHref(html: string): string {
  const href = html.match(/<a\b[^>]*href="([^"]+\.pdf)"/i)?.[1] ?? "";
  return href ? (absoluteDrupalUrl(href.replace(/&amp;/g, "&")) ?? "") : "";
}

/** Plain text of the rich text with any paragraph that only holds a PDF link removed. */
function htmlParasWithoutPdf(html: string): string {
  return html
    .replace(/<p\b[^>]*>\s*<a\b[^>]*\.pdf"[^>]*>[\s\S]*?<\/a>\s*<\/p>/gi, "")
    .replace(/<\/p>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Career Management Centre pages from Drupal (career_management_centre 5782 Mumbai,
 * 5783 Bengaluru). Each value falls back to the built-in page while its field is empty.
 */
async function getCmc(nid: number, base: CorporateData, withContacts: boolean): Promise<CorporateData> {
  const r = await getNodeReader("career_management_centre", nid, INCLUDE);
  if (!r) return base;
  const n = r.node;
  const banner = r.refs(n, "field_banner")[0];

  // Accordion panels; keep the built-in contact card on the panel with the same title.
  const panels: CorporatePanel[] = r
    .refs(n, "field_placements_data")
    .map((p) => {
      const title = r.text(p, "field_main_title");
      const html = rawHtml(p, "field_description");
      const match = base.placements.panels.find((b) => b.title.toLowerCase() === title.toLowerCase());
      return { id: p.id, title, html: html || undefined, contact: withContacts ? match?.contact : undefined };
    })
    .filter((p) => p.title);

  // Profile groups: each holds value/label pairs (class_profile: main = value, sub = label).
  const groups = r
    .refs(n, "field_student_profile_data")
    .map((p) => ({
      id: p.id,
      title: r.text(p, "field_main_title"),
      stats: r.refs(p, "field_data").map((s) => ({ value: r.text(s, "field_main_title"), label: r.text(s, "field_sub_title") })).filter((s) => s.value),
    }))
    .filter((g) => g.title);

  // Stat items share a card when their title matches (e.g. two "Domestic" rows).
  const cards: CorporateData["stats"]["cards"] = [];
  for (const p of r.refs(n, "field_placement_stats_data")) {
    const title = r.text(p, "field_main_title");
    const value = r.text(p, "field_package");
    if (!title || !value) continue;
    const item = { value, label: r.text(p, "field_package_type") };
    const card = cards.find((c) => c.title === title);
    if (card) card.items.push(item);
    else cards.push({ title, items: [item] });
  }

  return {
    hero: {
      image: or(r.image(banner, "field_desktop"), base.hero.image),
      title: or(r.text(banner, "field_main_title"), base.hero.title),
      body: or(r.paras(banner, "field_sub_title").join("\n") || r.text(banner, "field_sub_title"), base.hero.body),
    },
    overview: {
      heading: or(r.text(n, "field_overview_title"), base.overview.heading),
      paragraphs: or(r.paras(n, "field_overview_description"), base.overview.paragraphs),
      image: or(r.image(n, "field_overview_image"), base.overview.image),
      html: sanitizeCmsHtml(rawHtml(n, "field_overview_description")) || undefined,
    },
    placements: {
      heading: or(r.text(n, "field_placements_title"), base.placements.heading),
      body: or(r.paras(n, "field_placements_description").join(" "), base.placements.body),
      bodyHtml: rawHtml(n, "field_placements_description") || undefined,
      panels: or(panels, withContacts ? base.placements.panels : base.placements.panels.map((p) => ({ ...p, contact: undefined }))),
    },
    recruiters: {
      ...base.recruiters,
      heading: or(r.text(n, "field_recruiters_list_tile"), base.recruiters.heading),
      // Paragraphs without the "Download PDF" link paragraph (shown as the button instead).
      body: or(htmlParasWithoutPdf(rawHtml(n, "field_recruiters_list_descriptio")), base.recruiters.body),
      pdf: or(pdfHref(rawHtml(n, "field_recruiters_list_descriptio")), base.recruiters.pdf),
      disclaimer: or(r.paras(n, "field_recruiters_list_disclaimer").join(" "), base.recruiters.disclaimer),
      image: or(r.image(n, "field_our_recruiters_logo"), base.recruiters.image),
      // Every uploaded logo (file entities); alt text falls back to a generic name.
      logos: r.refs(n, "field_our_recruiters_logo")
        .map((f, i) => ({
          name: String((f as { meta?: { alt?: string } }).meta?.alt || `Recruiter ${i + 1}`),
          image: absoluteDrupalUrl((f.attributes.uri as { url?: string } | undefined)?.url) ?? "",
        }))
        .filter((l) => l.image),
    },
    batch: {
      heading: or(r.text(n, "field_student_profile_title"), base.batch.heading),
      body: or(r.paras(n, "field_student_profile_descriptio").join(" "), base.batch.body),
      groups: or(groups, base.batch.groups),
    },
    studentProfile: {
      image: or(r.image(n, "field_desktop_image"), base.studentProfile.image),
      heading: or(r.text(n, "field_student_profile_banner_tit"), base.studentProfile.heading),
      body: or(r.paras(n, "field_student_profile_banner_des").join(" "), base.studentProfile.body),
    },
    stats: {
      heading: or(r.text(n, "field_placement_opportunities_ti"), base.stats.heading),
      body: or(r.paras(n, "field_placement_opportunities_de").join(" "), base.stats.body),
      cards: or(cards, base.stats.cards),
    },
  };
}

export const getCmcMumbai = () => getCmc(5782, CORPORATE, true);
export const getCmcBengaluru = () => getCmc(5783, CORPORATE, false);
