import type { Metadata } from "next";
import { PROFILE_PREFIX } from "@/lib/seo/public-paths";
import { notFound } from "next/navigation";

import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import { SearchOverlay } from "@/components/SearchOverlay/SearchOverlay";
import { SearchProvider } from "@/components/SearchOverlay/search-context";
import { FacultyProfile } from "@/components/faculty/FacultyProfile/FacultyProfile";
import { getFacultyProfile } from "@/lib/drupal/faculty-api";

type Params = { params: Promise<{ slug: string }> };

// One profile page per Drupal faculty node (/about-us/faculty/<name-slug>).
// Empty list: pages render on first visit and are then cached (ISR),
// keeping the Amplify server bundle under its 250 MB limit.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getFacultyProfile(slug);
  return profile
    ? {
        title: `${profile.name} — Faculty | Welingkar`,
        description: profile.designation || "Faculty — Welingkar",
        // Canonical: the live-site profile address.
        alternates: { canonical: `${PROFILE_PREFIX.live}/${slug}` },
      }
    : { title: "Faculty — Welingkar" };
}

export default async function FacultyMemberPage({ params }: Params) {
  const { slug } = await params;
  const profile = await getFacultyProfile(slug);
  if (!profile) notFound();

  return (
    <SearchProvider>
      <div className="GlobalLayout">
        <Header />

        <main data-auto-reveal="reveal" style={{ ["--faculty-accent" as string]: "var(--color-orange)" }}>
          <FacultyProfile data={profile} />
        </main>

        <SearchOverlay />
        <ScrollToTop />
        <Footer />
      </div>
    </SearchProvider>
  );
}
