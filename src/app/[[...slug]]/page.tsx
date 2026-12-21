import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DrupalPageView } from "@/components/DrupalPageView";
import { SearchOverlay } from "@/components/SearchOverlay/SearchOverlay";
import { SearchProvider } from "@/components/SearchOverlay/search-context";
import { getPageByPath } from "@/lib/drupal";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";

// Content-only route (no cookies, headers or query strings). Force static so a
// Drupal call can never flip it to dynamic during the 5-minute refresh
// (that crashed "/" on Vercel with DYNAMIC_SERVER_USAGE).
export const dynamic = "force-static";

type PageProps = {
  params: Promise<{ slug?: string[] }>;
};

// Empty list: no page is prebuilt at build time. Each page renders on its
// first visit and is then cached (ISR), which keeps Drupal calls out of the
// Amplify build and the server bundle under its 250 MB limit.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageByPath(slug);

  if (!page) {
    return { title: "Page not found" };
  }

  return {
    title: page.title,
    description: `${page.title} — Welingkar`,
  };
}

export default async function DrupalDynamicPage({ params }: PageProps) {
  const { slug } = await params;
  const page = await getPageByPath(slug);

  if (!page) {
    notFound();
  }

  // test deployment
  return (
    <SearchProvider>
      <div className="GlobalLayout">
        <Header />
        {/* Home page only: scroll reveal for text and buttons; in-flow images open out from the centre (same as inner pages). */}
        <main data-auto-reveal={!slug?.length ? "reveal" : undefined}>
          <DrupalPageView page={page} />
        </main>
        <SearchOverlay />
        <ScrollToTop />
        <Footer />
      </div>
    </SearchProvider>
  );
}
