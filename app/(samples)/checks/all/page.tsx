import Gallery from "./Gallery";

/** Every example at once, for scripts/check-components.mjs. Not linked from the site. */
export default function AllComponentsPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
      <h1 className="pt-10 text-3xl font-semibold">All components</h1>
      <Gallery />
    </main>
  );
}
