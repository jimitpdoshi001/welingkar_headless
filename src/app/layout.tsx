import type { Metadata } from "next";
import {
  DM_Sans
} from "next/font/google";

import "@/styles/globals.scss";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  // Base for canonical URLs: the public domain (override with NEXT_PUBLIC_SITE_URL).
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.welingkar.org"),
  title: {
    default: "Welingkar",
    template: "%s | Welingkar",
  },
  description: "Headless Welingkar website powered by Drupal and Next.js",
  referrer: "strict-origin-when-cross-origin",
  // Stop iOS Safari turning numbers/dates/addresses into blue links.
  formatDetection: { telephone: false, date: false, address: false, email: false },
};

import { Suspense } from "react";
import { headers } from "next/headers";
import { NavigationLoader } from "@/components/Loader/NavigationLoader";
import { CityNormalizer } from "@/components/CityNormalizer/CityNormalizer";
import { LinkTargets } from "@/components/LinkTargets/LinkTargets";
import { ImageFallback } from "@/components/ImageFallback/ImageFallback";
import { ScrollAnimationProvider } from "@/components/animations";

const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Per-request CSP nonce from src/proxy.ts; lets the inline theme script run.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en"
      className={`${sans.className}`}
      // The theme script below sets data-theme before React hydrates.
      suppressHydrationWarning>
      <head>
        {/* Apply a saved dark-mode choice before first paint (no light flash). Light is the default. */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Suspense fallback={null}>
          <NavigationLoader />
        </Suspense>
        <CityNormalizer />
        <LinkTargets />
        <ImageFallback />
        <ScrollAnimationProvider>
          {children}
        </ScrollAnimationProvider>
      </body>
    </html>
  );
}
