import type { Component } from "@/lib/registry";

export const RULES = [
  "One primary button per view. Gold is for the rare offer that should stand out.",
  "Every form control has a visible label. Say what is wrong and how to fix it in `error`.",
  "Use the `cr-` colors, never raw ones, so light and dark both work.",
  "Never remove the focus ring. Never say something with color alone.",
  "Keep button labels on one line. Smallest text is 12px.",
  "Animate only transform, opacity and clip-path, and respect reduced motion.",
];

export const install = (packages: string[]) => `npm install ${packages.join(" ")}`;

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

/** A component as one text an assistant can read: choosing it, adding it, using it. */
export function describe(component: Component) {
  const { title, purpose, use, avoid, packages, needs, parts, files, example } = component;
  const props = parts
    .filter((part) => part.props.length || part.about)
    .map((part) => {
      const rows = part.props.map((prop) =>
        `- \`${prop.name}${prop.required ? "" : "?"}: ${prop.type}\`${prop.fallback ? ` (default \`${prop.fallback}\`)` : ""}${prop.about ? `: ${prop.about}` : ""}`);
      return [`### ${part.name}`, part.about, rows.join("\n"), part.native && "Also takes the usual HTML attributes."].filter(Boolean).join("\n\n");
    });
  return [
    `# Crescent: ${title}`,
    purpose,
    `## Use it for\n\n${list(use)}`,
    `## Choose something else when\n\n${list(avoid)}`,
    `## Add it\n\nNeeds React 19, Tailwind CSS 4 and Crescent's theme (crescent.css).\n\n\`\`\`sh\n${install(packages)}\n\`\`\`${needs.length ? `\n\nBrings these components with it: ${needs.join(", ")}.` : ""}`,
    `## Example\n\n\`\`\`tsx\n${example}\`\`\``,
    `## Props\n\n${props.join("\n\n")}`,
    `## Design rules\n\n${list(RULES)}`,
    `## Files\n\n${files.map(({ path, code }) => `\`${path}\`\n\n\`\`\`tsx\n${code}\`\`\``).join("\n\n")}`,
  ].join("\n\n") + "\n";
}
