"use client";

export default function ErrorPage() {
  return (
    <div className="pt-10 sm:pt-16">
      <h1 className="text-display text-balance">Something went wrong</h1>
      <p className="mt-6 max-w-[34rem] text-site-quiet">The page couldn&rsquo;t be shown. Loading it again usually helps.</p>
      <button type="button" onClick={() => location.reload()} className="site-focus site-button mt-8 text-small">Load it again</button>
    </div>
  );
}
