import type { SitePage } from "@/lib/pages/site-pages";
import { getNodeReader, or } from "../node-page";

/** Drupal node--enquire_now 5959 (/enquire-now). */
const NID = 5959;

/**
 * Enquire Now banner from Drupal: title, subtitle and desktop image. Each value
 * falls back to the built-in page while its Drupal field is empty. The form
 * itself stays built-in.
 */
export async function withEnquireContent(base: SitePage): Promise<SitePage> {
  const r = await getNodeReader("enquire_now", NID, ["field_banner", "field_banner.field_desktop", "field_banner.field_desktop.field_media_image"]);
  if (!r) return base;
  const banner = r.refs(r.node, "field_banner")[0];
  return {
    ...base,
    title: or(r.text(banner, "field_main_title"), base.title),
    subtitle: or(r.paras(banner, "field_sub_title").join(" "), base.subtitle ?? ""),
    image: or(r.image(banner, "field_desktop"), base.image ?? ""),
  };
}
