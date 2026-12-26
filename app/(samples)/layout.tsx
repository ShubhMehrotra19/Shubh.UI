import type { Metadata } from "next";
import { themeScript } from "@/lib/theme";
import "./samples.css";

export const metadata: Metadata = { title: "Crescent sample", robots: { index: false } };

/** Inside the site, a sample starts in the mode of the page around it. */
const script = `(function(){try{if(parent!==window){document.documentElement.classList.toggle("dark",parent.document.documentElement.classList.contains("dark"));return}}catch(e){}
${themeScript}})()`;

export default function SamplesLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-cr-canvas text-cr-ink">
        <script dangerouslySetInnerHTML={{ __html: script }} />
        {children}
      </body>
    </html>
  );
}
