import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

/** Basic Latin only, to keep pages light. Other letters use the system font. */
const schibsted = localFont({
  src: "./fonts/schibsted-grotesk.woff2",
  weight: "400 700",
  variable: "--font-schibsted",
});

export const metadata: Metadata = {
  title: "Shubh.UI",
  description: "React and Tailwind CSS components you can copy into your project.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={schibsted.variable} suppressHydrationWarning>
      {/* Menus and dialogs are drawn straight into the body, and are samples, not part of the site. */}
      <body className="font-sans has-data-site:font-sample">{children}</body>
    </html>
  );
}
