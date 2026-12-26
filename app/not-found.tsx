import Link from "next/link";
import { themeScript } from "@/lib/theme";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-content-center justify-items-start gap-4 bg-cr-canvas px-5 text-cr-ink">
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <h1 className="text-3xl font-semibold tracking-[-0.02em]">This page doesn&rsquo;t exist</h1>
      <p className="max-w-prose text-cr-muted">The link may be old, or the address may have a typo.</p>
      <Link
        href="/"
        className="cr-focus mt-2 inline-flex h-10 items-center rounded-cr bg-cr-primary px-4 text-sm font-semibold text-cr-on-primary hover:bg-cr-primary-hover pointer-coarse:h-11"
      >
        Go to the home page
      </Link>
    </main>
  );
}
