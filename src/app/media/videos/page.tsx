import type { Metadata } from "next";
import { MediaGridPage } from "@/components/medialist/MediaGridPage";
import { VIDEOS_PAGE } from "@/lib/medialist/media-data";
import { sitePageMetadata } from "@/lib/pages/page-metadata";

export const metadata: Metadata = sitePageMetadata("/media/videos");

export default function Page() {
  return <MediaGridPage data={VIDEOS_PAGE} />;
}
