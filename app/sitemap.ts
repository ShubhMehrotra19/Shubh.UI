import type { MetadataRoute } from "next";
import { components } from "@/lib/registry";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/components", "/docs", "/contact", ...components.map(({ name }) => `/components/${name}`)].map((path) => ({ url: site.url + path }));
}
