import type { Metadata } from "next";
import { Code } from "@/components/site/Code";
import { CopyButton, CopyPage } from "@/components/site/CopyButton";
import { Files } from "@/components/site/Files";
import { Preview } from "@/components/site/Preview";
import { install } from "@/lib/describe";
import { components, findComponent, groups, type Part } from "@/lib/registry";
import { roomFor } from "@/lib/room";

type Props = { params: Promise<{ name: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => components.map(({ name }) => ({ name }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, title, purpose } = findComponent((await params).name)!;
  return { title, description: `${title} for React and Tailwind CSS. ${purpose}`, alternates: { canonical: `/components/${name}` } };
}

export default async function ComponentPage({ params }: Props) {
  const component = findComponent((await params).name)!;
  const { name, title, purpose, use, avoid, packages, needs, parts, files, example, related } = component;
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
          <ol className="mt-6 flex list-decimal flex-col gap-8 pl-5 marker:text-site-quiet">
            <li>
              <p>Set up Crescent once, with <a href="/docs#start" className="site-focus site-link">the guide</a>.</p>
            </li>
            <li>
              <p>Install what it needs.</p>
              <div className="mt-3 flex items-center justify-between gap-4 border border-site-line bg-site-raised px-4 py-1">
                <code className="min-w-0 py-2 wrap-anywhere site-code">{install(packages)}</code>
                <CopyButton label="Copy" text={install(packages)} />
              </div>
            </li>
            <li>
              <p className="mb-3">
                Copy {files.length === 1 ? "this file" : "these files"} to the same place in your project.
                {files.length > 1 && " Skip any you already have."}
                {needs.length > 0 && ` It brings ${needs.map((other) => findComponent(other)!.title.toLowerCase()).join(" and ")} with it.`}
              </p>
              <Files name={name} paths={files.map((file) => file.path)} />
            </li>
          </ol>
        </section>

        <section aria-labelledby="example" className="mt-20">
          <h2 id="example" className="mb-6 text-title">Example</h2>
          <Code title="The sample above" code={example} lang="tsx" />
        </section>

        <section aria-labelledby="props" className="mt-20">
          <h2 id="props" className="text-title">Props</h2>
          {parts.map((part) => <PartProps key={part.name} part={part} />)}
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
