import type { Metadata } from "next";
import { Code } from "@/components/site/Code";
import { Command } from "@/components/site/Command";
import { CopyPage } from "@/components/site/CopyButton";
import { Frame } from "@/components/site/Frame";
import { BigToggle } from "@/components/site/ModeControl";
import { Rise } from "@/components/site/Rise";
import { describe } from "@/lib/describe";
import { components, findComponent, groups, theme } from "@/lib/registry";
import { site } from "@/lib/site";
import "./opening.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The part of the theme a brand would change first. */
const brand = theme.split("\n").filter((line) => /--cr-(primary|on-primary|soft|gold|radius):/.test(line));

const questions = [
  { ask: "Is it free?", answer: "Yes, for work too. Crescent is MIT licensed. The components under Motion use GSAP, which is free but has a license of its own." },
  { ask: "Do I need shadcn/ui?", answer: "No. Crescent borrows its command to copy files into your project. Nothing else comes along." },
  { ask: "Will an update break my changes?", answer: "Nothing updates by itself, because the files are yours. Run a command again to get the newest version, and it asks before replacing a file." },
  { ask: "Which frameworks does it work with?", answer: "It is written for React 19 and Tailwind CSS 4, and tested in Next.js." },
  { ask: "Can everyone use it?", answer: "That is the aim. Every component works from the keyboard, passes automatic accessibility checks in light and dark, and keeps still for people who ask for less motion." },
];

export default function HomePage() {
  const guidance = describe(findComponent("select")!, site.url).trim();
  return (
    <>
      <section className="grid items-center gap-x-16 gap-y-12 pt-10 sm:pt-16 lg:grid-cols-2 lg:pt-20">
        <div>
          <h1 className="text-display text-balance">
            <span className="site-line">Components</span>{" "}
            <span className="site-line">you get</span>{" "}
            <span className="site-line">to keep</span>
          </h1>
          <p className="mt-7 max-w-[30rem] text-site-quiet">
            React and Tailwind components that become code in your own project. Read them, change
            them, and let your AI tools use them properly.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 text-small">
            <a href="/components" className="site-focus site-button">Browse components</a>
            <a href="/docs" className="site-focus site-link">Read the guide</a>
          </div>
        </div>
        <div className="site-sky"><BigToggle /></div>
      </section>

      <section aria-labelledby="working" className="pt-28 sm:pt-36">
        <h2 id="working" className="text-title">A working screen</h2>
        <p className="mt-3 max-w-[34rem] text-site-quiet">
          Everything here is Crescent and everything works. Book a night, cancel it, then change
          your mind.
        </p>
        <Frame src="/scene" title="A booking screen made with Crescent" room={640} className="mt-8" />
      </section>

      <section aria-labelledby="motion" className="pt-28 sm:pt-36">
        <h2 id="motion" className="text-title">Some of them move</h2>
        <p className="mt-3 max-w-[34rem] text-site-quiet">
          {components.filter(({ group }) => group === "Motion").length} components are animated with GSAP.
          Sort the moons and watch the rows trade places. If your device asks for less motion, they
          stay still.
        </p>
        <Frame src="/scene/motion" title="A list of moons made with Crescent's animated components" room={480} className="mt-8" />
      </section>

      <section aria-labelledby="blocks" className="pt-28 sm:pt-36">
        <h2 id="blocks" className="text-title">{components.length} components</h2>
        <Rise className="mt-10 flex flex-col gap-10">
          {groups.map((group) => (
            <div key={group} className="grid gap-x-14 gap-y-2 md:grid-cols-[10rem_minmax(0,1fr)] md:items-baseline">
              <dt className="text-small text-site-quiet">{group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-7 gap-y-1 text-title">
                  {components.filter((component) => component.group === group).map(({ name, title }) => (
                    <li key={name}><a href={`/components/${name}`} className="site-focus decoration-2 underline-offset-[0.18em] hover:underline">{title}</a></li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </Rise>
      </section>

      <section aria-labelledby="ai" className="grid gap-x-16 gap-y-10 pt-28 sm:pt-36 lg:grid-cols-2">
        <div>
          <h2 id="ai" className="text-title text-balance">Written for people, and for their AI</h2>
          <p className="mt-5 text-site-quiet">
            AI tools often pick the wrong component or make up options. Here you copy a short note
            for each: when to use it, its options and one example.
          </p>
          <p className="mt-4 text-site-quiet">
            The code isn&rsquo;t in it. Your AI runs one command to fetch that, so it never uses up
            your prompt.
          </p>
          <CopyPage label="Copy the note for select" from="/ai/select.md" className="site-button mt-7" />
        </div>
        <Code title="select.md" code={guidance} lang="md" />
      </section>

      <section aria-labelledby="yours" className="grid gap-x-16 gap-y-10 pt-28 sm:pt-36 lg:grid-cols-2">
        <div>
          <h2 id="yours" className="text-title text-balance">Your colors, in one file</h2>
          <p className="mt-5 text-site-quiet">
            Every component takes its colors and corners from the theme. Change these few lines and
            all of them follow, in light and dark.
          </p>
          <a href="/docs#theming" className="site-focus site-link mt-7 inline-block text-small">How theming works</a>
        </div>
        <Code
          title="crescent.css"
          lang="css"
          code={`:root {\n${brand.slice(0, 5).join("\n")}\n}\n\n.dark {\n${brand.slice(5).join("\n")}\n}`}
        />
      </section>

      <section aria-labelledby="start" className="grid gap-x-16 gap-y-10 pt-28 sm:pt-36 lg:grid-cols-2">
        <div>
          <h2 id="start" className="text-title text-balance">In your project in two commands</h2>
          <p className="mt-5 text-site-quiet">
            The theme goes in once and holds every color. After that, each component is one command, and it brings
            whatever it needs.
          </p>
          <a href="/docs#start" className="site-focus site-link mt-7 inline-block text-small">All the steps</a>
        </div>
        <ol className="flex min-w-0 flex-col gap-6">
          <li><p className="mb-2 text-small">First, the theme</p><Command name="theme" fallback={site.url} /></li>
          <li><p className="mb-2 text-small">Then a component, such as the button</p><Command name="button" fallback={site.url} /></li>
        </ol>
      </section>

      <section aria-labelledby="questions" className="pt-28 sm:pt-36">
        <h2 id="questions" className="text-title">Questions</h2>
        <dl className="mt-10 border-t border-site-line">
          {questions.map(({ ask, answer }) => (
            <div key={ask} className="grid gap-x-16 gap-y-2 border-b border-site-line py-6 lg:grid-cols-2">
              <dt className="text-heading">{ask}</dt>
              <dd className="text-site-quiet">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
