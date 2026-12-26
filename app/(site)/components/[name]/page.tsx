import type { Metadata } from "next";
import { Fragment } from "react";
import { Code } from "@/components/site/Code";
import { Command } from "@/components/site/Command";
import { CopyPage } from "@/components/site/CopyButton";
import { Files } from "@/components/site/Files";
import { Preview } from "@/components/site/Preview";
import { components, findComponent, groups, type Part } from "@/lib/registry";
import { roomFor } from "@/lib/room";
import { site } from "@/lib/site";

type Props = { params: Promise<{ name: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => components.map(({ name }) => ({ name }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, title, purpose } = findComponent((await params).name)!;
  return { title, description: `${title} for React and Tailwind CSS. ${purpose}`, alternates: { canonical: `/components/${name}` } };
}

export default async function ComponentPage({ params }: Props) {
  const component = findComponent((await params).name)!;
  const { name, title, purpose, use, avoid, needs, alongside, parts, functions, types, files, example, related } = component;
  const place = components.indexOf(component);
  const nearby = [
    { label: "Previous", item: components[place - 1] },
    { label: "Next", item: components[place + 1] },
  ].filter(({ item }) => item);

  return (
    <div className="grid gap-x-14 lg:grid-cols-[10rem_minmax(0,1fr)]">
      <nav aria-label="Components" className="sticky top-8 hidden max-h-[calc(100svh-4rem)] self-start overflow-y-auto pt-16 pb-4 text-small lg:block">
        {groups.map((group) => (
          <div key={group} className="mb-6">
            <p className="text-site-quiet">{group}</p>
            <ul>
              {components.filter((other) => other.group === group).map((other) => (
                <li key={other.name}>
                  <a
                    href={`/components/${other.name}`}
                    aria-current={other === component ? "page" : undefined}
                    className="site-focus block py-1 underline-offset-4 -outline-offset-2 hover:underline aria-[current=page]:underline"
                  >
                    {other.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <article className="min-w-0 pt-10 sm:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="min-w-0">
            <h1 className="text-display">{title}</h1>
            <p className="mt-5 max-w-[34rem] text-site-quiet">{purpose}</p>
          </div>
          <CopyPage label="Copy for AI" from={`/ai/${name}.md`} className="site-button" />
        </div>

        <div className="mt-10"><Preview name={name} title={title} room={roomFor(name)} /></div>

        <div className="mt-20 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          <Advice title="Use it for" items={use} />
          <Advice title="Choose something else when" items={avoid} />
        </div>

        <section aria-labelledby="add" className="mt-20">
          <h2 id="add" className="text-title">Add it to your project</h2>
          <p className="mt-5 mb-3">
            Run this in your project. It adds the code and the npm packages it needs
            {needs.length > 0 && <>, along with <Names of={needs} /></>}.
          </p>
          <Command name={name} fallback={site.url} />
          <p className="mt-3 text-site-quiet">
            If it&rsquo;s your first Crescent component, <a href="/docs#start" className="site-focus site-link">add the theme</a> first.
          </p>
          <details className="mt-8">
            <summary className="site-focus min-h-11 w-fit cursor-pointer py-2 hover:underline">Read or copy the files yourself</summary>
            <p className="mt-3 mb-4 text-site-quiet">Paths start inside <code className="site-code">src</code> if your project has one.</p>
            <Files name={name} paths={files.map((file) => file.path)} />
          </details>
        </section>

        <section aria-labelledby="example" className="mt-20">
          <h2 id="example" className="text-title">Example</h2>
          <p className="mt-3 mb-6 text-site-quiet">
            {alongside.length > 0 ? <>It also uses <Names of={alongside} />, which you add the same way.</> : "The sample at the top of this page."}
          </p>
          <Code title={`${name}-example.tsx`} code={example} lang="tsx" />
        </section>

        <section aria-labelledby="props" className="mt-20">
          <h2 id="props" className="text-title">Props</h2>
          {parts.map((part) => <PartProps key={part.name} part={part} />)}
          {functions.map((item) => (
            <section key={item.name} className="mt-10">
              <h3 className="text-heading">{item.name}</h3>
              <p className="mt-1 text-site-quiet"><Words text={item.about} /></p>
              <code className="mt-3 block wrap-anywhere site-code">{item.signature}</code>
            </section>
          ))}
          {types.length > 0 && (
            <section className="mt-10">
              <h3 className="text-heading">Types</h3>
              <dl className="mt-4 border-t border-site-line">
                {types.map((type) => (
                  <div key={type.name} className="grid gap-x-8 gap-y-1 border-b border-site-line py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                    <dt className="wrap-anywhere"><code className="font-bold site-code">{type.name}</code></dt>
                    <dd className="min-w-0"><code className="block wrap-anywhere site-code">{type.code}</code></dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </section>

        <section aria-labelledby="related" className="mt-20">
          <h2 id="related" className="text-title">Related</h2>
          <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
            {related.map((other) => (
              <li key={other}><a href={`/components/${other}`} className="site-focus site-link">{findComponent(other)!.title}</a></li>
            ))}
          </ul>
        </section>

        <nav aria-label="Next and previous" className="mt-20 flex justify-between gap-8 border-t border-site-line pt-6">
          {nearby.map(({ label, item }) => (
            <a key={label} href={`/components/${item.name}`} className={`group site-focus block ${label === "Next" ? "ml-auto text-right" : ""}`}>
              <span className="block text-small text-site-quiet">{label}</span>
              <span className="text-heading underline-offset-4 group-hover:underline">{item.title}</span>
            </a>
          ))}
        </nav>
      </article>
    </div>
  );
}

/** "button, toast and badge", each leading to its page. */
function Names({ of: names }: { of: string[] }) {
  return names.map((name, index) => (
    <Fragment key={name}>
      {index > 0 && (index === names.length - 1 ? " and " : ", ")}
      <a href={`/components/${name}`} className="site-focus site-link">{findComponent(name)!.title.toLowerCase()}</a>
    </Fragment>
  ));
}

function Advice({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="text-heading">{title}</h2>
      <ul className="mt-3 flex flex-col gap-3 text-site-quiet">
        {items.map((item) => <li key={item}><Linked text={item} /></li>)}
      </ul>
    </section>
  );
}

/** Advice such as "use radio-group", with the name leading to its page. */
function Linked({ text }: { text: string }) {
  return text.split(/(?<=\buse )([a-z-]+)/).map((part, index) => {
    const other = index % 2 ? findComponent(part) : undefined;
    return other ? <a key={index} href={`/components/${part}`} className="site-focus site-link">{other.title.toLowerCase()}</a> : <Words key={index} text={part} />;
  });
}

/** Text in which `this` is code. */
function Words({ text }: { text: string }) {
  return text.split("`").map((part, index) => (index % 2 ? <code key={index} className="site-code">{part}</code> : part));
}

function PartProps({ part }: { part: Part }) {
  const extra = part.native && "It also takes the usual HTML attributes.";
  return (
    <section className="mt-10">
      <h3 className="text-heading">{part.name}</h3>
      <p className="mt-1 text-site-quiet">
        <Words text={[part.about, extra, !part.about && !extra && !part.props.length && "It takes no options of its own."].filter(Boolean).join(" ")} />
      </p>
      {part.props.length > 0 && (
        <dl className="mt-4 border-t border-site-line">
          {part.props.map((prop) => (
            <div key={prop.name} className="grid gap-x-8 gap-y-1 border-b border-site-line py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <dt className="wrap-anywhere">
                <code className="font-bold site-code">{prop.name}</code>
                {prop.required && <span className="ml-2 text-small text-site-quiet">Required</span>}
              </dt>
              <dd className="min-w-0">
                <code className="block wrap-anywhere site-code">{prop.type}</code>
                {(prop.about || prop.fallback) && (
                  <p className="mt-1 text-small text-site-quiet">
                    <Words text={[prop.about, prop.fallback && prop.fallback !== "undefined" && `Starts as \`${prop.fallback}\`.`].filter(Boolean).join(" ")} />
                  </p>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
