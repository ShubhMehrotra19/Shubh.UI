# Crescent 2: Building Blocks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The remaining 19 building blocks, each with guidance and an example, on one page that shows them all.

**Architecture:** Components live in `registry/ui`, shared helpers in `registry/lib`. Base UI provides behavior; calendar, file drop and table are our own. Popups draw into `body`, so the site's `body` uses the sample font and site pages set theirs.

**Tech Stack:** As plan 1. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-26-crescent-design.md`

Moved to plan 5, where they are first used: the script that generates props tables, registry files and the skill's reference. This plan writes the `meta` files it will read.

## Global Constraints

- Everything in plan 1's list, and `DESIGN.md`.
- Form controls take `label`, `hint` and `error`, and share one field layout.
- Choices are data: `options: { value, label, hint?, disabled? }[]`.
- Anything that opens closes with Escape and gives focus back.

## Review Focus

- A value that isn't among a select's options: shows the placeholder, doesn't crash (Task 2).
- A date outside `min` and `max`: can't be chosen by mouse or keyboard (Task 3).
- The same file dropped twice, a file of the wrong type, one that is too large: each says why in words (Task 3).
- Filtering a table while on its last page: goes to a page that exists (Task 3).
- Long, unbroken text in menus, toasts, badges and cells: no sideways scroll (Task 5).

---

### Task 1: Shared helpers

**Files:** Create `registry/lib/{field.tsx,icons.tsx,popup.ts,use-scrolls.ts}`; modify `registry/ui/{input,dialog}.tsx` to use them.

**Interfaces:** Produces `useField({ id, hint, error, describedBy }): { id, control }`, `Field({ id, label, hint, error, group?, className, children })`, `popup` and `option` class strings, `useScrolls(): { outer, inner, scrolls }`.

- [x] Extract with the existing tests staying green.

### Task 2: Choices and text

**Files:** Create `registry/ui/{textarea,select,combobox,checkbox,radio-group,slider,otp-input}.tsx`; test `tests/forms.test.tsx`.

- [x] Tests, see them fail, implement, see them pass.

### Task 3: Date, files and table

**Files:** Create `registry/ui/{date-picker,file-drop,data-table}.tsx`; test `tests/data.test.tsx`.

- [x] Tests, see them fail, implement, see them pass.

### Task 4: Things that open, and small parts

**Files:** Create `registry/ui/{drawer,menu,popover,tooltip,accordion,toast,command-menu,skeleton,badge}.tsx`; test `tests/overlays.test.tsx`.

- [x] Tests, see them fail, implement, see them pass.

### Task 5: Guidance and the page

**Files:** Create `registry/meta/<name>.ts` (25), `registry/examples/<name>.tsx` (25), `app/preview/components/`; test `tests/registry.test.ts`; modify `scripts/check-preview.mjs`.

**Interfaces:** Produces `Meta = { name, title, group, purpose, use: string[], avoid: string[], related: string[] }`.

- [x] `registry.test.ts`: every component has meta and an example; every `related` name exists.
- [x] Browser checks at 360 and 1440 in both modes: axe, no sideways scroll, each popup opens on screen, page weight.
- [x] Look at every screenshot.
