import { themeScript } from "@/lib/theme";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-content-center justify-items-start gap-4 bg-site-page px-5 text-site-ink">
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <h1 className="text-title">This page doesn&rsquo;t exist</h1>
      <p className="max-w-prose text-site-quiet">The link may be old, or the address may have a typo.</p>
      {/* This page ships with every other one, and next/link would add 3 KB to each. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a
        href="/"
        className="site-focus mt-2 inline-flex h-10 items-center bg-site-ink px-4 text-small text-site-page hover:underline pointer-coarse:h-11"
      >
        Go to the home page
      </a>
    </main>
  );
}
