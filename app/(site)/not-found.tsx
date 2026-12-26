import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="pt-10 sm:pt-16">
      <h1 className="text-display text-balance">This page doesn&rsquo;t exist</h1>
      <p className="mt-6 max-w-[34rem] text-site-quiet">The link may be old, or the address may have a typo.</p>
      <a href="/components" className="site-focus site-button mt-8 text-small">See the components</a>
    </div>
  );
}
