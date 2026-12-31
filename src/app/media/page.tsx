import type { Metadata } from "next";
import { MediaGridPage } from "@/components/medialist/MediaGridPage";
import { getAllNewsForMedia } from "@/lib/drupal/news";
import { MEDIA_PAGE, type MediaCard } from "@/lib/medialist/media-data";
import { sitePageMetadata } from "@/lib/pages/page-metadata";

export const metadata: Metadata = sitePageMetadata("/media");
export const revalidate = 300;

/** Drupal field_date (YYYY-MM-DD) -> "May 13, 2025", read as a plain date (no timezone shift). */
function formatCardDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" }).format(d);
}

export default async function Page() {
  const news = await getAllNewsForMedia();
  const cards: MediaCard[] = news.map((n) => ({
    id: n.id,
    category: "News",
    image: n.image ?? "",
    imageAlt: n.imageAlt,
    date: formatCardDate(n.date),
    text: n.title,
    href: n.href || "#",
  }));

  return <MediaGridPage data={{ ...MEDIA_PAGE, cards }} />;
}
