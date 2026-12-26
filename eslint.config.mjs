import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...next,
  // Pages are light enough to load whole, and next/link would add 3 KB to each.
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  globalIgnores([".next/**", "next-env.d.ts", ".superpowers/**"]),
]);
