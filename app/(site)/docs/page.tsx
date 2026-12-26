import type { Metadata } from "next";
import { Code } from "@/components/site/Code";
import { Command } from "@/components/site/Command";
import { RULES } from "@/lib/describe";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guide",
  description: "Set up Crescent, change its colors, add dark mode and use it with Claude Code or Cursor.",
  alternates: { canonical: "/docs" },
};

const parts = [
  { id: "start", title: "Start" },
  { id: "theming", title: "Theming" },
  { id: "dark-mode", title: "Dark mode" },
  { id: "motion", title: "Motion" },
  { id: "ai", title: "AI tools" },
  { id: "rules", title: "Design rules" },
];

const imports = `@import "tailwindcss";
@import "../components/crescent/crescent.css";`;

const body = `<body className="bg-cr-canvas text-cr-ink">{children}</body>`;

const rebrand = `:root {
  --cr-primary: oklch(0.45 0.13 160);
  --cr-primary-hover: oklch(0.38 0.11 160);
  --cr-radius: 0;
}`;

const beforePaint = `<script
  dangerouslySetInnerHTML={{
    __html: \`document.documentElement.classList.toggle("dark",
      localStorage.theme === "dark" ||
      (!localStorage.theme && matchMedia("(prefers-color-scheme: dark)").matches))\`,
  }}
/>`;

const toggle = `"use client";

import { useSyncExternalStore } from "react";
import { ThemeToggle } from "@/components/crescent/theme-toggle";

const page = () => document.documentElement;

function watch(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(page(), { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

export function ModeSwitch() {
  const dark = useSyncExternalStore(watch, () => page().classList.contains("dark"), () => false);

  function change(next: boolean) {
    page().classList.toggle("dark", next);
    localStorage.theme = next ? "dark" : "light";
  }

  return <ThemeToggle checked={dark} onCheckedChange={change} />;
}
`;

export default function GuidePage() {
  return (
    <div className="grid gap-x-14 lg:grid-cols-[10rem_minmax(0,44rem)]">
      <nav aria-label="On this page" className="sticky top-8 hidden self-start pt-16 text-small lg:block">
        <ul>
          {parts.map(({ id, title }) => (
            <li key={id}><a href={`#${id}`} className="site-focus block py-1 underline-offset-4 hover:underline">{title}</a></li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0 pt-10 sm:pt-16">
        <h1 className="text-display">Guide</h1>
        <p className="mt-6 max-w-[34rem] text-site-quiet">
          Crescent isn&rsquo;t a package you import. A command puts its files in your project, and
          from then on they are yours.
        </p>

        <Part id="start" title="Start">
          <p>You need React 19, Tailwind CSS 4, and an <code className="site-code">@/</code> path that points at your source folder, as new Next.js projects have.</p>
          <p>Add the theme, once. It holds every color the components use.</p>
          <Command name="theme" fallback={site.url} />
          <p>Import it in your main CSS file, after Tailwind.</p>
          <Code title="app/globals.css" code={imports} lang="css" />
          <p>
            Give the page its colors in your root layout. New Next.js projects also set colors
            on <code className="site-code">body</code> in that CSS file: delete that rule, or dark mode will be hard to read.
          </p>
          <Code title="app/layout.tsx" code={body} lang="tsx" />
          <p>
            Now add components. Every page in <a href="/components" className="site-focus site-link">the list</a> has
            its own command, like this one for the button.
          </p>
          <Command name="button" fallback={site.url} />
          <p>
            It puts the code in <code className="site-code">components/crescent</code>, inside <code className="site-code">src</code> if
            you have one, and installs the npm packages. The command is shadcn&rsquo;s, but you don&rsquo;t need
            shadcn/ui.
          </p>
          <p>
            If it asks to replace a file, either you have changed that file or Crescent has a newer one. Say yes if you
            haven&rsquo;t changed it. If you have, commit your work first, say yes, then use git to bring your changes back in.
          </p>
        </Part>

        <Part id="theming" title="Theming">
          <p>
            Components never contain a color. They read names such as <code className="site-code">--cr-primary</code> from
            the theme, so a new value there reaches all of them.
          </p>
          <Code title="A green brand with square corners" code={rebrand} lang="css" />
          <p>
            Set the same names under <code className="site-code">.dark</code> for dark mode. When you change a color,
            check that the text on it still reads easily.
          </p>
          <p>
            Every name starts with <code className="site-code">cr-</code>, so the theme can sit beside one you already
            have. Text uses your project&rsquo;s own font.
          </p>
        </Part>

        <Part id="dark-mode" title="Dark mode">
          <p>
            Components turn dark inside anything with the class <code className="site-code">dark</code>. Usually that is
            the whole page. Put this first in the body, so the page never flashes the wrong mode.
          </p>
          <Code title="In your root layout" code={beforePaint} lang="tsx" />
          <p>
            Add <code className="site-code">suppressHydrationWarning</code> to the <code className="site-code">html</code> element,
            since the script changes its class before React starts. Then
            add <a href="/components/theme-toggle" className="site-focus site-link">the theme toggle</a> and use it like this.
          </p>
          <Code title="components/mode-switch.tsx" code={toggle} lang="tsx" />
          <p>
            If only part of a page is dark, menus and dialogs opened from it are still drawn at the end of the page.
            Pass that part as their <code className="site-code">container</code> and they match it.
          </p>
        </Part>

        <Part id="motion" title="Motion">
          <p>
            Most components move with plain CSS. The ones under Motion in <a href="/components" className="site-focus site-link">the list</a> use
            GSAP, which the command installs for you.
          </p>
          <p>
            They stay still for people who ask their device for less motion, and anything that keeps moving has a pause
            button. What a page shows first is never hidden to be animated in, so nobody waits for it.
          </p>
          <p>
            GSAP is free, for commercial work too, but it isn&rsquo;t MIT like Crescent. It has <a href="https://gsap.com/standard-license" className="site-focus site-link">its own license</a>,
            which mainly rules out no-code animation builders that compete with Webflow.
          </p>
        </Part>

        <Part id="ai" title="AI tools">
          <p>The best way is to add the Crescent skill to your project. It works in Claude Code and Cursor.</p>
          <Command name="skill" fallback={site.url} />
          <p>
            After that you paste nothing. Ask for a screen, and your AI picks the components, fetches them and follows
            the design rules below. It reads the skill only when a task needs it.
          </p>
          <p>
            For a single component, press Copy for AI on its page. That copies a short note with its options and an
            example. The code is left out, because one command fetches it without using up your prompt.
          </p>
          <p>
            Tools that can read the web can start from <a href="/llms.txt" className="site-focus site-link">llms.txt</a>.
          </p>
        </Part>

        <Part id="rules" title="Design rules">
          <p>What keeps screens made with Crescent looking like one product.</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-site-quiet">
            {RULES.map((rule) => (
              <li key={rule}>{rule.split("`").map((text, index) => (index % 2 ? <code key={index} className="site-code">{text}</code> : text))}</li>
            ))}
          </ul>
          <p>
            For languages written right to left, wrap your app in Base UI&rsquo;s <code className="site-code">DirectionProvider</code> as
            well as setting <code className="site-code">dir</code>, or the slider will be drawn backwards.
          </p>
          <p>
            Found something wrong? <a href={`${site.repository}/issues`} className="site-focus site-link">Open an issue</a> or <a href="/contact" className="site-focus site-link">send a message</a>.
          </p>
        </Part>
      </div>
    </div>
  );
}

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8 pt-20">
      <h2 id={`${id}-title`} className="text-title">{title}</h2>
      <div className="mt-6 flex flex-col gap-5">{children}</div>
    </section>
  );
}
