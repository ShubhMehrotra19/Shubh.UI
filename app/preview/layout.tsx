import type { Metadata } from "next";
import { themeScript } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Crescent UI preview",
  description: "The logo, the colors and the first five components, in light and dark.",
  robots: { index: false },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <div className="min-h-svh bg-site-page text-site-ink">{children}</div>
    </>
  );
}
