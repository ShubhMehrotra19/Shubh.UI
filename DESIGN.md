# Crescent design

There are two designs here, and they stay apart. A test fails if one uses the other's styles.

## The website

The frame around the components. It stays quiet so they bring the color. Its values are in `app/globals.css` and start with `site-`.

- **Color:** ivory and black, with grays between. No accent color. Links and pressed controls are underlined.
- **Shape:** square corners, no shadows. Separate with space first, then with `site-line`.
- **Type:** Schibsted Grotesk. Each style sets its own size, weight, line height and letter spacing, so don't add those by hand.

| Style | Use | Weight | Line height | Letter spacing |
|---|---|---|---|---|
| `text-display` | One per section | 500 | 0.98 | -0.05em |
| `text-title` | Page parts | 500 | 1.1 | -0.03em |
| `text-heading` | Groups | 600 | 1.35 | -0.012em |
| `text-body` | Reading | 400 | 1.6 | 0 |
| `text-small` | Labels, captions, links | 500 | 1.5 | 0.005em |

- **Focus:** `site-focus`.

## The components

What people install. Their values are in `registry/theme/crescent.css` and start with `cr-`.

- **Color:** royal purple for the main action, gold for highlights, soft purple for other buttons, on plain white or near black. Purple is solid, never a gradient.
- **Shape:** 6px corners. Only floating things have a shadow.
- **Type:** they inherit the project's font. On the site, show them in `font-sample`, never in the site's font.
- **Pictures keep their own colors.** The sun is yellow and the moon is gray in every theme; only the sky behind them follows the mode.
- **Focus:** `cr-focus`.

On the site, always show components on their own `bg-cr-canvas`, never straight on the page.

## Both

- Never remove the focus ring.
- Text passes WCAG AA in light and dark.
- Smallest text is 12px, no weight below 400. Button labels stay on one line.
- Nothing scrolls sideways, except inside a table or code block.
- Animate only `transform`, `opacity` and `clip-path`, and respect reduced motion.
- Full-height screens use `svh`.
- Pages stay under 170 KB before the visitor interacts. Load the rest on demand.
