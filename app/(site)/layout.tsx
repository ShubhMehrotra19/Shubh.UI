import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { site } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "./site.css";

/** Basic Latin only, to keep pages light. Other letters use the system font. */
const schibsted = localFont({
  src: "../fonts/schibsted-grotesk.woff2",
  weight: "400 700",
  variable: "--font-schibsted",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: components that become your code`, template: `%s, ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_US", url: "/" },
  twitter: { card: "summary_large_image" },
};

/** Lets the browser start on black or ivory, instead of white, while the first page arrives. */
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f6f2e6" }, { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" }],
};

/** Browsers that can will prepare a page when its link is hovered, so moving around feels instant. */
const ahead = JSON.stringify({ prerender: [{ where: { href_matches: "/*" }, eagerness: "moderate" }] });

/**
 * Plays the home page's opening once a visit, and ends it as soon as someone does anything. It runs
 * before the first paint. A page prepared ahead of a click is someone already looking around.
 * It listens with `capture`, since React stops some events from going further while it starts.
 */
const opening = `(function(){try{var page=document.documentElement,seen=sessionStorage.getItem("opened");sessionStorage.setItem("opened","1");if(seen||document.prerendering||location.pathname!=="/"||location.hash)return;page.classList.add("site-opening");["pointerdown","keydown","wheel","touchstart"].forEach(function(type){addEventListener(type,function(){page.classList.remove("site-opening")},{once:true,passive:true,capture:true})})}catch(e){}})()`;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={schibsted.variable} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col bg-site-page font-sans text-body text-site-ink">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: opening }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: ahead }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:site-button focus:absolute focus:z-10">Skip to the content</a>
        <Header />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
