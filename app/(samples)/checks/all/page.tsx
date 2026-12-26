import { components, groups } from "@/lib/registry";
import { Toaster } from "@/registry/ui/toast";

/** Every example at once, for scripts/check-components.mjs. Not linked from the site. */
export default async function AllComponentsPage() {
  const examples = await Promise.all(components.map(async (component) => ({
    ...component,
    Example: (await import(`@/registry/examples/${component.name}`)).default as React.ComponentType,
  })));
  return (
    <main className="mx-auto max-w-6xl px-5 pb-28 sm:px-8">
      <h1 className="pt-10 text-3xl font-semibold">All components</h1>
      {groups.map((group) => (
        <section key={group} aria-labelledby={group} className="pt-12">
          <h2 id={group} className="text-2xl font-semibold">{group}</h2>
          <div className="mt-8 border-b border-cr-line">
            {examples.filter((item) => item.group === group).map(({ name, title, purpose, Example }) => (
              <article key={name} className="grid gap-x-10 gap-y-5 border-t border-cr-line py-8 md:grid-cols-[15rem_minmax(0,1fr)]">
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm text-cr-muted">{purpose}</p>
                </div>
                <div data-sample={name} className="min-w-0 p-5 sm:p-8"><Example /></div>
              </article>
            ))}
          </div>
        </section>
      ))}
      <Toaster />
    </main>
  );
}
