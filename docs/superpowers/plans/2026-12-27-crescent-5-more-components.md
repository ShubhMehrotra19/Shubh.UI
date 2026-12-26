# Crescent 5: thirty more components, and short prompts

Asked for by Shubh on 2026-12-27: more choice (after shadcn/ui, Material UI, Ant Design and Pines), and a "Copy for AI" that costs few tokens.

## Thirty more (55 in total)

- Actions: toggle-group, context-menu, menubar, copy-button. `menu` also gains submenus and checkable items.
- Forms: number-field, password-field, autocomplete, checkbox-group, rating, tag-input, date-range-picker.
- Overlays: alert-dialog, hover-card.
- Navigation (new group): navigation-menu, breadcrumb, pagination, stepper, sidebar.
- Display: avatar, card, alert, progress, timeline, tree-view, carousel, kbd, empty-state, stat, code-block, description-list.

Same rules as the first 25: works by keyboard and on phones, both modes, native form values, form reset, long words, high contrast, no invented colors.

## Short prompts

- `/r/<name>.json`: shadcn's registry format. `npx shadcn@latest add <site>/r/<name>.json` puts the files in place and installs the packages. Tried in projects with and without `src`; needs no shadcn setup.
- `/ai/<name>.md`: that command, when to use it, its props in one line each, one example. No source. A test holds every one under 500 tokens (counted as characters / 4).
- `/r/skill.json`: puts a skill in the project, so nothing has to be pasted.

## Done when

Tests, lint, build, `check-components.mjs` and `check-site.mjs` pass, and every component installs by the command and builds in a new project.
