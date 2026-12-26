import type { Component } from "@/lib/registry";

export const RULES = [
  "One primary button per view. Gold is for the rare offer that should stand out.",
  "Every form control has a visible label. Say what is wrong and how to fix it in `error`.",
  "Use the `cr-` colors, never raw ones, so light and dark both work.",
  "Never remove the focus ring. Say how urgent something is in words, never with color alone.",
  "Keep button labels on one line. Smallest text is 12px.",
  "Animate only transform, opacity and clip-path, and respect reduced motion.",
];

export const install = (packages: string[]) => `npm install ${packages.join(" ")}`;

/** Gets a component's files and packages from this site. The code never passes through a prompt. */
export const add = (origin: string, name: string) => `npx shadcn@latest add ${origin}/r/${name}.json`;

export const firstTime = (origin: string) =>
  `First time only (no components/crescent/crescent.css yet): run \`${add(origin, "theme")}\`. In the main CSS file, after \`@import "tailwindcss";\`, add \`@import "../components/crescent/crescent.css";\`, remove any other \`body\` colors, and give \`<body>\` the classes \`bg-cr-canvas text-cr-ink\`.`;

/** A comment earns its place in a prompt only where the type can't say it. */
const note = ({ type, about }: Component["parts"][number]["props"][number]) =>
  about && /\bnumber\b(?! \|)|\bDay\b|^ReactElement$/.test(type) && !type.includes("=>") ? ` (${about.split(". ")[0].replace(/\.$/, "")})` : "";

/** Everything an assistant needs to use a component, and nothing it can fetch by itself. */
export function describe(component: Component, origin: string) {
  const { name, title, purpose, use, avoid, alongside, parts, functions, types, example } = component;
  const props = parts.map((part) => {
    const list = part.props
      .filter((prop) => prop.name !== "container")
      .map((prop) => `${prop.name}${prop.required ? "" : "?"}: ${prop.type}${note(prop)}`);
    if (part.native) list.push("...HTML attributes");
    return `- ${part.name}${list.length ? ` { ${list.join("; ")} }` : ""}`;
  });
  return [
    `Use Crescent's ${title} (React, Tailwind CSS 4). ${purpose}`,
    `Get it: \`${add(origin, name)}\`\nIt creates components/crescent/${name}.tsx. Don't rewrite it. If it asks to replace a file, keep any local edits and take the rest.\n${firstTime(origin)}`,
    `Use for: ${use.join(" ")}\nNot for: ${avoid.join(" ")}`,
    [...props, ...functions.map((item) => `- ${item.signature}`), ...types.map((type) => `- type ${type.name} = ${type.code}`)].join("\n"),
    `Example${alongside.length ? ` (also needs ${alongside.join(", ")})` : ""}:\n\`\`\`tsx\n${example}\`\`\``,
  ].join("\n\n") + "\n";
}

/** The skill a project can keep, so that nothing has to be pasted. Read only when a task calls for it. */
export function skill(components: Component[], origin: string) {
  return `---
name: crescent
description: Builds user interfaces with Crescent, a React and Tailwind CSS component library whose code lives in components/crescent. Use when adding or changing buttons, forms, menus, dialogs, tables, navigation or any other interface in this project.
---

# Crescent

1. Pick a component from the list below.
2. If components/crescent/<name>.tsx is missing, run \`${add(origin, "<name>")}\`.
3. Read its props in that file, or fetch ${origin}/ai/<name>.md for props and an example.
4. If the command stops to ask about replacing a file, either it was edited here or Crescent has a newer one, and nothing after it was added. If git shows no edits since it was added, run the command again with \`--overwrite\`. Otherwise fetch ${origin}/r/<name>.json, merge the new parts into the edited file, and create the files that are missing.

${firstTime(origin)}

## Rules

${RULES.map((rule) => `- ${rule}`).join("\n")}

## Components

${components.map(({ name, purpose }) => `- ${name}: ${purpose}`).join("\n")}
`;
}
