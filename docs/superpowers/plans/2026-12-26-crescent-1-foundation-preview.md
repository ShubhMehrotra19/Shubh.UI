# Crescent 1: Foundation and Preview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/preview` page showing three logos, the colors, and five working components in light and dark, on the upgraded stack.

**Architecture:** `registry/` holds the only source of the theme and components; the Next.js app imports from it directly. The old pages stay reachable until plan 4 replaces them.

**Tech Stack:** Next 16, React 19, Tailwind 4, Base UI, Vitest, Testing Library, axe-core, playwright-core.

**Spec:** `docs/superpowers/specs/2026-12-26-crescent-design.md` (step 1 of "Order of work")

Later plans: 2 building blocks and generation, 3 AI/motion/sections, 4 site and email, 5 command and skill, 6 release. Each is written after the one before it, because the look is chosen here.

## Global Constraints

- Variables and classes carry the `cr-` prefix. Components never contain raw color values.
- Installed components follow a `.dark` class.
- Corners about 6px. Surfaces flat; only floating things have a shadow, tinted teal.
- Never remove the focus ring. Button labels stay on one line. Smallest text 12px, no weight below 400.
- Animate only `transform`, `opacity` and `clip-path`; respect reduced motion.
- Text colors pass WCAG AA in both modes.
- Site font Schibsted Grotesk; components inherit the project's font.
- Under 170 KB compressed per page before interaction, counting fonts and images.

## Review Focus

- A very long button label in a narrow column: stays on one line, is cut with an ellipsis, page does not scroll sideways (Task 3).
- A busy button pressed again: does not fire twice, keeps its accessible name (Task 2).
- An input with an error: the message is announced with the field, not shown by color alone (Task 2).
- Stored theme is junk or storage is blocked: page still renders and follows the system (Task 3).
- A dialog taller than a phone screen: scrolls inside, close button reachable (Task 3).

---

### Task 1: Upgrade the stack

**Files:** Modify `package.json`, `tsconfig.json`, `postcss.config.mjs`, `app/globals.css`, `next.config.mjs`, `app/componentsPage/[component]/page.tsx`; delete `tailwind.config.ts`, `.eslintrc.json`; create `eslint.config.mjs`, `vitest.config.mts`, `.gitattributes`.

**Interfaces:** Produces scripts `dev`, `build`, `lint`, `typecheck`, `test`.

- [ ] Remove `mongodb`, `mongoose`; install the stack above at current versions.
- [ ] Move Tailwind to `@import "tailwindcss"` and `@tailwindcss/postcss`; scan `componentLibrary/` so old previews get their styles.
- [ ] Make the `[component]` page read `params` as a promise (`React.use`), and move `images.domains` to `remotePatterns`.
- [ ] Run `npm run typecheck`, `npm run lint`, `npm run build` in parallel where they don't share output. Expected: all pass, and `/`, `/componentsPage`, `/componentsPage/Button`, `/documentation` return 200.
- [ ] Commit.

### Task 2: Theme and five components

**Files:** Create `registry/theme/crescent.css`, `registry/lib/cn.ts`, `registry/ui/{button,input,switch,tabs,dialog}.tsx`; test `tests/theme.test.ts`, `tests/components.test.tsx`.

**Interfaces:** Produces
- `cn(...inputs: ClassValue[]): string`
- `Button` props: native button props, `variant?: "primary" | "secondary" | "ghost" | "danger"`, `size?: "sm" | "md" | "lg"`, `busy?: boolean`
- `Input` props: native input props, `label: string`, `hint?: string`, `error?: string`
- `Switch` props: Base UI switch root props, `label: string`
- `Tabs`, `TabsList`, `TabsTab`, `TabsPanel`; `Dialog`, `DialogTrigger`, `DialogClose`, `DialogContent` (props `title: string`, `description?: string`)
- Theme colors `canvas, surface, subtle, line, ink, muted, primary, primary-hover, on-primary, moon, on-moon, danger, on-danger, focus`, used as `bg-cr-*` and `text-cr-*`; `rounded-cr`, `shadow-cr-float`

- [ ] Write `theme.test.ts`: parse the light and dark blocks, compute WCAG contrast, and assert at least 4.5 for ink/canvas, ink/surface, muted/canvas, muted/surface, muted/subtle, on-primary/primary, on-primary/primary-hover, on-moon/moon, on-danger/danger, danger/surface; at least 3 for focus/canvas and focus/surface; and that both modes define the same names.
- [ ] Write `components.test.tsx`: busy button ignores clicks, has `aria-busy`, keeps its name; input error sets `aria-invalid` and is in the accessible description; switch toggles with Space; arrow key moves tabs; dialog opens, closes with Escape and returns focus; no axe violations; no raw color (`#`, `rgb(`, `oklch(`, Tailwind palette names) in `registry/ui`.
- [ ] Run `npm test`. Expected: FAIL, modules missing.
- [ ] Implement, using Base UI for switch, tabs and dialog.
- [ ] Run `npm test`. Expected: PASS. Commit.

### Task 3: Logos and the preview page

**Files:** Create `components/brand/Logo.tsx`, `app/preview/{layout,page}.tsx`, `app/preview/*.tsx` parts, `lib/theme.ts`; test `tests/themeMode.test.ts`, `scripts/check-preview.mjs`.

**Interfaces:** Produces `Logo({ variant: "plain" | "moon" | "letter", className? })`; `resolveMode(stored: string | null, systemDark: boolean): "light" | "dark"`; `themeScript: string`.

- [ ] Write `themeMode.test.ts`: `resolveMode("dark", false)` is `"dark"`; `("light", true)` is `"light"`; `(null, true)`, `("junk", true)` are `"dark"`; `("system", false)` is `"light"`; `themeScript` does not throw when `localStorage` does.
- [ ] Implement, then build the page: logos at large, wordmark and 16px sizes, in color and one color; colors by role; five components in realistic use, side by side in light and dark.
- [ ] Write `check-preview.mjs` against a production build at 360, 768 and 1440 wide in both modes: no sideways scroll, no console errors, no axe violations, dialog fits and closes at 360x480, a long button label stays on one line, and compressed transfer under 170 KB. Save screenshots outside the repo.
- [ ] Run it, look at every screenshot, fix what looks wrong, run again. Expected: PASS.
- [ ] Commit, then stop for Shubh's choice.
