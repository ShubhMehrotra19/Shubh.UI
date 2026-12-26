import type { Metadata } from "next";
import { site } from "@/lib/site";

/** What search results and link previews say about a page. Its picture is the `opengraph-image` beside it. */
export function meta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.name, type: "website", locale: "en_US" },
  };
}
