import type { Metadata } from "next";
import { CecdPage } from "@/components/weresearch/CecdPage/CecdPage";
import { sitePageMetadata } from "@/lib/pages/page-metadata";

export const metadata: Metadata = sitePageMetadata("/weresearch/cases");

export default function Page() {
  return <CecdPage />;
}
