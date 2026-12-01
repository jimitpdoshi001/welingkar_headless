import { TENDERS, type Tender, type TendersPageData } from "@/lib/tenders/tenders-data";
import { absoluteDrupalUrl } from "../jsonapi";
import { getNodeReader } from "../node-page";

const NID = 5802;

/** "2026-11-22" → "22/11/2026" (the listing's date format, also used by its month/year filters). */
const toDmy = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : "";
};

/**
 * Drupal end time -> "05:30 PM". Accepts seconds since midnight (time field module)
 * or "HH:MM[:SS]" text; anything else is shown as typed.
 */
const toTime = (raw: string) => {
  let h: number, m: number;
  if (/^\d+$/.test(raw)) [h, m] = [Math.floor(Number(raw) / 3600), Math.floor((Number(raw) % 3600) / 60)];
  else {
    const t = raw.match(/^(\d{1,2}):(\d{2})/);
    if (!t) return raw;
    [h, m] = [Number(t[1]), Number(t[2])];
  }
  if (h > 23 || m > 59) return raw;
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

/**
 * /tenders from Drupal (tender node 5802): intro and tender rows, each with its
 * status, start date, end date, end time and PDF. Empty fields show as empty cells.
 * The built-in page is used only when Drupal cannot be reached.
 */
export async function getTenders(): Promise<TendersPageData> {
  const r = await getNodeReader("tender", NID, ["field_tender", "field_tender.field_pdf", "field_tender.field_pdf.field_media_document"]);
  if (!r) return TENDERS;
  const n = r.node;
  const items: Tender[] = r
    .refs(n, "field_tender")
    .map((p) => {
      // field_pdf is a Document media item; its file sits in field_media_document.
      const file = r.refs(r.refs(p, "field_pdf")[0], "field_media_document")[0];
      const pdf = absoluteDrupalUrl((file?.attributes.uri as { url?: string } | undefined)?.url) ?? "";
      return {
        id: p.id,
        title: r.text(p, "field_main_title"),
        status: r.text(p, "field_status"),
        startDate: toDmy(r.text(p, "field_date")),
        endDate: toDmy(r.text(p, "field_end_date").slice(0, 10)), // date or datetime -> date part
        endTime: (() => {
          const t = r.text(p, "field_end_time");
          return t ? toTime(t) : "";
        })(),
        documentLabel: pdf ? "Download" : "",
        documentUrl: pdf,
      };
    })
    .filter((t) => t.title);
  return {
    ...TENDERS,
    heading: r.text(n, "field_intro_title") || TENDERS.heading,
    intro: r.paras(n, "field_intro_description"),
    items,
  };
}
