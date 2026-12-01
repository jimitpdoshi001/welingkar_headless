import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RegistryPage } from "@/components/shell/RegistryPage";
import { withEnquireContent } from "@/lib/drupal/pages/enquire";
import { sitePageMetadata } from "@/lib/pages/page-metadata";
import { getSitePage } from "@/lib/pages/site-pages";

export const metadata: Metadata = sitePageMetadata("/enquire-now");
export const revalidate = 300;

export default async function Page() {
  const base = getSitePage("/enquire-now");
  if (!base) notFound();
  return <RegistryPage path="/enquire-now" data={await withEnquireContent(base)} />;
}
