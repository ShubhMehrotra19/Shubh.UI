<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img src="docs/images/home-light.png" alt="The Crescent website">
</picture>

# Crescent

React and Tailwind CSS components that become code in your own project. There are 67, from buttons and forms to data tables and animated text, in light and dark.

[See them all](https://crescent.10xshubh.dev/components) · [Read the guide](https://crescent.10xshubh.dev/docs)

## Start

You need React 19, Tailwind CSS 4, and an `@/` import path, as new Next.js projects have.

1. Add the theme, once.

   ```sh
   npx shadcn@latest add https://crescent.10xshubh.dev/r/theme.json
   ```

2. Import it in your main CSS file, after Tailwind. Delete any other colors set on `body` there.

   ```css
   @import "tailwindcss";
   @import "../components/crescent/crescent.css";
   ```

3. Give the page its colors in your root layout.

   ```tsx
   <body className="bg-cr-canvas text-cr-ink">
   ```

4. Add components.

   ```sh
   npx shadcn@latest add https://crescent.10xshubh.dev/r/button.json
   ```

   ```tsx
   import { Button } from "@/components/crescent/button";

   <Button>Save changes</Button>
   ```

The files land in `components/crescent` and are yours to change. The command is shadcn's, but you don't need shadcn/ui.

## With AI tools

Add the Crescent skill to your project. Then ask for a screen, and your assistant picks the components and fetches them itself.

```sh
npx shadcn@latest add https://crescent.10xshubh.dev/r/skill.json
```

It goes in `.claude/skills`, for Claude Code and Cursor. Other tools can start from [llms.txt](https://crescent.10xshubh.dev/llms.txt), or you can press **Copy for AI** on a component's page. Neither includes source code, so they use little of your prompt.

## Work on Crescent

```sh
npm install
npm run dev
```

| Folder | What it holds |
|---|---|
| `registry/ui`, `registry/lib` | The components people install |
| `registry/theme` | Their colors and corners |
| `registry/examples`, `registry/meta` | The sample and the advice on each page |
| `app`, `components/site` | The website |

After changing anything in `registry`, run `npm run registry` to update `registry.json`, which the site and the install command read. [DESIGN.md](DESIGN.md) has the design rules.

To add a component, create a file with the same name in `ui`, `examples` and `meta`.

| Check | Command |
|---|---|
| Code | `npm run lint` and `npm run typecheck` |
| Behavior and accessibility | `npm test` |
| The site in Chrome | `npm run build`, then `node scripts/check-site.mjs shots` |
| Every component in Chrome | `npm run build`, then `node scripts/check-components.mjs shots` |

The contact form needs a [Resend](https://resend.com) account. [.env.example](.env.example) lists the settings.

## License

[MIT](LICENSE). The components under Motion install [GSAP](https://gsap.com), which is free but has [its own license](https://gsap.com/standard-license). The website's font, Schibsted Grotesk, has [its own license](app/fonts/OFL.txt).
