# Crescent 4: Site and Email Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The real website in place of the old one: home, components, docs, contact.

**Architecture:** Two root layouts. `app/(site)` has the site's design and almost no JavaScript. `app/(samples)` holds the live components, each in its own page, shown on the site through same-origin frames. So the two designs, their CSS and their popups never meet, and phone width is real. `registry.json` is generated from the component files and is the only source for names, props, guidance and code.

**Tech Stack:** As before, plus shiki (build time only). Resend is called with `fetch`, with no package.

**Spec:** `docs/superpowers/specs/2026-12-26-crescent-design.md`

Done ahead of plan 3 at Shubh's request. Plan 3's components appear on the site by themselves once their files exist.

## Global Constraints

- `DESIGN.md`, and everything in plan 1's list.
- Under 170 KB per page before samples load; samples are measured and reported apart.
- Say only what is true today. The install command isn't published, so the site shows how to copy the code. `lib/site.ts` has one switch, `commandIsLive`, for release.
- No invented numbers, customers or quotes.

## Review Focus

- A component address that doesn't exist: a real 404 (Task 3).
- Scripts blocked: pages can still be read, and the code reached (Task 3).
- Clipboard refused: says so, and the code can still be selected (Task 3).
- Resend is slow, refuses, or isn't set up: never "Sent", and the text stays (Task 4).
- An address or name with line breaks or HTML in it: can't add headers or markup to the email (Task 4).

---

### Task 1: The registry file

**Files:** Create `scripts/build-registry.mjs`, `registry.json` (generated), `lib/registry.ts`; test `tests/registry.test.ts`.

**Interfaces:** Produces `components: Component[]` with `{ name, title, group, purpose, use, avoid, related, packages, needs, parts: { name, about, props: { name, type, required, fallback, about }[], native }[], files: { path, code }[], example }`. Paths and imports are those of the user's project, under `components/crescent/`.

- [ ] Test: the file on disk equals a fresh build; Button's `variant` lists its five values with `primary` as fallback; `data-table` includes the files it needs, checkbox and skeleton among them; no code mentions `@/registry`.

### Task 2: Samples

**Files:** Create `app/(samples)/{layout.tsx,samples.css,sample/[name]/page.tsx,scene/page.tsx}`; move the all-in-one and edge-case pages to `app/(samples)/checks/`.

- [ ] The frame follows its parent's mode and reports its height.

### Task 3: Site pages

**Files:** Create `app/(site)/{layout,page,not-found,error}.tsx`, `app/(site)/components/`, `app/(site)/docs/`, `components/site/{Header,Footer,Frame,Search,Code,CopyButton}.tsx`, routes `code/[name]`, `ai/[name]`, `llms.txt`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`; redirects in `next.config.mjs`.

### Task 4: Contact

**Files:** Create `lib/contact.ts`, `app/api/contact/route.ts`, `app/(site)/contact/page.tsx`; test `tests/contact.test.ts`.

**Interfaces:** Produces `readMessage(data: unknown): { ok: true, message } | { ok: false, errors }`, `POST` answering 200, 400 (field errors), 429, 502 or 503.

### Task 5: Take the old site away

- [ ] Delete the old pages, `componentLibrary/`, their images and the video; remove `gsap`, `lucide-react`, `@emailjs/browser`, `@studio-freight/lenis`. Keep `public/team`.
- [ ] `scripts/check-site.mjs`: every page at three widths in both modes.
