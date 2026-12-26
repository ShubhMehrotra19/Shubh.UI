# Crescent: design

Shubh.UI becomes **Crescent**, a React component library and design system that installs its source code into a project with one command and teaches AI coding tools how to use it.

Items marked *(call)* are choices the builder's side made and Shubh can change.

## Why

Shubh has almost a year of professional experience, and the current library no longer shows how they work. It should become something they, other developers, and AI tools (Claude Code, Cursor) use in real projects.

## Today

- 18 components in 6 groups, almost all fixed demos: no props, labels or actions. The first sign-in component is a picture of a form.
- The code people copy is a second, handwritten copy of each component, so it can drift from the preview.
- Tailwind does not scan `componentLibrary/`, so previews can lose styles.
- The contact form uses EmailJS and says "Sent!" on click, whatever happens.
- Next 14, React 18, Tailwind 3. `mongodb` and `mongoose` are installed but unused. A 32 MB video sits in `public/`. There is no license.

## Goals

1. 45 components that take real props and work by keyboard, on phones, and in light and dark mode.
2. `npx crescent-ui init` and `npx crescent-ui add <name>` put the code and the AI skill in the user's project.
3. An AI tool with the skill picks the right component, uses only props that exist, and follows the design rules.
4. A site that shows each component live, with the exact source people install.

## Non-goals

- Vue, Svelte, React Native, Tailwind 3 or React 18 support.
- Accounts, a database, paid tiers, or a visual theme editor.
- Automatic updates of code a user already installed. They re-run `add`.

## Anti-goals

- Looking like Devlink. Its engineering rules carry over; its blue and orange, fonts and raised look do not.
- Looking like a default AI-made site: purple gradients, glows, gradient text, emoji labels, uppercase tracked labels, grids of identical boxes.
- Two copies of any component's source, or any handwritten props table.
- Invented customers, numbers or quotes.

## Decisions Shubh made

- A standalone identity, separate from Devlink.
- A simple cosmic name: Crescent.
- Current component libraries are the reference, with modifications.
- Installed by a simple command that puts the code in the user's project, plus a skill for Cursor and Claude.
- Latest versions of the stack. Email through Resend.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Our own command that copies source and the skill (picked)** | One simple command and editable code; we maintain a small package |
| shadcn's CLI plus the `skills` CLI only | Nothing to maintain; two tools and shadcn setup for the user |
| A regular npm dependency | Easy updates; code sits in `node_modules`, out of reach for users and AI |

The components are also published in shadcn's registry format, so that route works too.

## Name and logo

- Product: **Crescent**. Wordmark: lowercase "crescent". Page titles: "Crescent UI".
- npm: `crescent-ui` (returned 404, so looks free, on 2026-12-26; `crescent` is taken). Procore has an internal-looking package, `@procore/crescent`; check for trademark and domain conflicts before publishing.
- Logo, chosen by Shubh: a crescent turned to the side, which stands in for the first "c" of the wordmark. One shape, one color.

## Look

**Two separate designs, decided by Shubh.** The website is black, gray and ivory with square corners and its own type system, so the components bring the color. The components keep their own palette on plain white or near black, and look the same on the site as in a user's project. `DESIGN.md` describes both, and a test keeps them apart. The rest of this section is about the components unless it says otherwise.

- **Color, chosen by Shubh:** royal purple for the brand and actions, gold for highlights and rare offers, plain white (light) or near black (dark) for backgrounds. The website uses ivory, `#0A0A0A` and `#A5A5A5`. Red is only for errors and destructive actions. Purple is always solid, never a gradient or a glow.
- **Buttons are colorful:** primary is purple, gold stands out from it, secondary is a soft purple. Quiet gray buttons are not a variant; `ghost` has no background.
- **Surfaces:** flat, with crisp small corners (about 6px). Only things that float (menus, dialogs, toasts) have a shadow, tinted purple in light mode.
- **Type:** Schibsted Grotesk for the site, and a monospaced font with slashed zeros for code *(call)*. Installed components inherit the project's own font.
- **Modes:** light, dark and system, set before first paint. The switch is a small sky: a yellow sun in a blue sky by day, a gray cratered crescent and stars on black by night, in colors of its own. It ships as the `theme-toggle` component; the site adds "Match system" beside it.
- **Theming:** every color, the corner size and the fonts are CSS variables under Tailwind 4's `@theme`. Rebranding means changing those few values. Components never contain raw color values.
- **Living beside other themes** *(call)*: Crescent's variables and classes carry a `cr-` prefix, and files go in `components/crescent/`. Existing themes and shadcn components stay untouched, and a Crescent component never imports someone else's button. The theming docs show how to point Crescent's colors at an existing brand.
- **Dark mode for users** *(call)*: installed components follow a `.dark` class, as most projects do. `theme-toggle` ships as a component. Storing the choice and the first-paint script belong to the site; the docs give the few lines to copy.

## Design rules (written to `DESIGN.md` and used by the skill)

Carried over from Devlink's work:

- Separate with space and surface before lines.
- Buttons keep their label on one line. One primary button per view.
- Never remove the focus ring.
- Nothing scrolls sideways, except a contained area such as a table or code block.
- Full-height screens use `svh`.
- Smallest text is 12px, and no weight below 400.
- Animate only `transform`, `opacity` and `clip-path`, so motion stays smooth on slow devices. Respect reduced motion.
- Overlapping elements fade together through their shared parent.
- Any gradient is eased. Shadows carry the color of what they sit on.
- Codes and code use slashed zeros. Quote marks hang outside the text.
- Say urgency in words, never by color alone.
- Show outlines while loading, not spinners. A button's own busy state is the exception.

## Components

Behavior comes from Base UI where it has the part. Otherwise use native HTML elements.

**Building blocks (25):** button, input, textarea, select, combobox, checkbox, radio-group, switch, slider, otp-input, date-picker, file-drop, dialog, drawer, menu, popover, tooltip, tabs, accordion, toast, command-menu, data-table, skeleton, badge, theme-toggle.

**AI chat (6):** prompt-box, message, reasoning, tool-call, sources, code-block. These only display: they take data and callbacks, and call no AI service.

**Motion (6):** marquee, dock, number-ticker, animated-list, tilt-card, text-reveal.

**Sections (8):** navbar, sidebar, hero, pricing, faq, sign-in, contact-form, footer. They are built from the building blocks and take their content as props.

Every component:

- is typed, forwards `className` and native props, and exposes variants as props;
- has a loading, empty, error or disabled state wherever one makes sense;
- has a `meta` file: one-line purpose, when to use it, when not to, related components, and examples that the site also renders;
- uses `motion` only where CSS can't do the job.

`data-table` sorts, filters, selects and pages over rows held in the browser. `sign-in` and `prompt-box` hand values to callbacks and include no backend.

How far the larger ones go *(call)*:

- `date-picker` opens a calendar and picks one date. No ranges in the first release.
- `message` shows whatever content it is given and has a streaming state. It includes no Markdown parser.
- `code-block` has a filename, copy button and line numbers. It shows plain code, or highlighted code the caller passes in. The site highlights its code at build time.
- User projects get only Base UI, the class-name helpers, an icon package, and `motion` where a component needs it.

The 18 old components are replaced by these, not kept alongside.

### Borrowed code

- shadcn/ui and Magic UI are MIT: code may be adapted, with their notices kept in `THIRD_PARTY_NOTICES.md` and in the header of the adapted file.
- Aceternity UI (no redistribution of source) and React Bits (MIT with Commons Clause): ideas only, no code.
- Any other library: check its license file first.
- Crescent itself is MIT.

## Structure

One repo, npm workspaces *(call)*:

```
app/                 the site (Next.js)
registry/            the only source: components, meta, theme, lib
packages/crescent-ui the command
skill/               handwritten part of the skill
scripts/             builds everything generated
DESIGN.md
```

One build script reads `registry/` and generates the props tables (from the TypeScript types), the source shown on the site, `public/r/*.json` in shadcn's format, `llms.txt`, the skill's component reference, and the files bundled in the npm package. CI fails if generated files are out of date.

## The command

- `init`: finds the framework (Next.js or Vite), source folder, import alias and package manager; adds the theme to the global CSS file, adds the class-name helper, installs the skill, and writes `crescent.json` with those choices. If React or Tailwind is too old, it stops and says what to upgrade. If Tailwind or the import alias is missing, as in a fresh Vite app, it offers to set them up, and `--yes` accepts *(call)*. If it can't edit a config file safely, it leaves the file alone and prints the lines to add.
- `add <names...>`: copies the components and the ones they depend on, and installs needed npm packages. `add --all` adds everything.
- `list`: shows the components and their purposes.
- `skill`: installs or refreshes only the AI skill.

Rules:

- Component files are bundled in the npm package, so versions always match and no server is needed.
- It never overwrites a changed file without asking. When it can't ask, it skips the file and says so; `--overwrite` forces it. `--yes` accepts defaults for AI tools and CI.
- It shows what it wrote, writes only inside the project, and sends no usage data.
- Running `init` twice changes nothing the second time.

## The AI skill

Named `crescent-ui`. `SKILL.md` is short: when to use it, how to add components, the design rules, and a table for choosing a component. One generated reference file per component holds its props, examples and don'ts, and is read only when needed.

- Frontmatter uses only `name`, `description` and `license`, so other tools accept it.
- Installed to `.claude/skills/crescent-ui/` for Claude Code and `.agents/skills/crescent-ui/` for Cursor and other tools. Cursor's folder comes from the `skills` CLI's own table, not from Cursor's docs, which could not be read. Confirm it in Cursor during the build, and change the folder if it is wrong.
- Because the repo contains the skill, `npx skills add <repo>` also works.

## The site

- **Home:** real components in use, the install command, and how the AI skill works.
- **Components:** searchable gallery by group. Each component has a page with a live preview, light/dark and phone-width switches, variants, install command, source, props and accessibility notes.
- **Docs:** getting started, theming, AI setup, design rules.
- **404 and error pages**, page titles, descriptions and link preview images.
- `/componentsPage`, `/componentsPage/[component]` and `/documentation` redirect to their new places.
- Hard limit, checked in CI *(call)*: under 180 KB compressed per page, counting fonts and images but not the live sample, which runs in a frame of its own and loads when it comes into view. It was 170 KB; React and Next turned out to need 139 KB alone.
- The 32 MB video and unused images are removed.

## Email

- The site's contact form and the `contact-form` component use the same code: a Next.js route that validates input and sends through Resend.
- Settings: `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`. Without them the form says email isn't set up, and never pretends to send.
- "Sent" shows only after Resend accepts the message. On failure, the typed text stays and the person can retry.
- A hidden trap field and a small per-visitor limit reduce spam *(call: the limit is best effort, with no database)*.
- In Vite projects, `contact-form` installs without the route and takes an `onSubmit`.
- The site sends the message to Shubh. There is no automatic reply to the visitor *(call: replies to unverified addresses invite abuse)*.

## Checks

- Each component: rendering, keyboard use, and an automated accessibility check in both modes.
- The site: phone, tablet and desktop widths, no sideways scroll, no console errors, page weight.
- The command: `init` and `add --all` in a fresh Next.js app and a fresh Vite app, then type-check and build both.
- The skill: ask an AI tool with the skill to build three screens, and check that it uses only real components and props.
- GitHub Actions runs everything except the AI check on each pull request, with independent jobs in parallel.

## Order of work

1. Upgrade the stack, set up the theme, and build the **preview page**: three logos, the colors, and about five components in both modes. **Stop for Shubh's choice.**
2. Building blocks, with the generation script and checks.
3. AI chat, motion and sections.
4. The site and email.
5. The command and skill.
6. Release.

Work happens on `feat/crescent`, in a pull request.

## Needs Shubh's go-ahead or action

- Choosing the logo and approving the look (step 1).
- Merging to `main`, publishing to npm (needs their npm login), and renaming the GitHub repo and Vercel address. The rename comes last; until then, links use the current repo address.
- Adding the Resend settings in Vercel, with a sender domain verified in Resend.
- Switching off the old EmailJS service once the new form is live.

## Left to the builder

Exact color values (must pass WCAG AA), the code font, prop names, animation timing, the test tools, page layouts, and how props are extracted from types.
