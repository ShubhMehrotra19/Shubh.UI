# Crescent design

There are two designs here, and they stay apart. A test fails if one uses the other's styles.

## The website

The frame around the components. It stays quiet so they bring the color. Its values are in `app/(site)/site.css` and start with `site-`.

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
- **Code:** `site-code`. Keywords are bold, comments are quiet, and there is no color.
- **Opening:** once a visit, the home page opens like an eclipse: a crescent in a night sky, whose shadow grows into the page. CSS only. The page is open within 1.2 seconds, and a click, key or scroll ends it at once.
- **Lines:** text starts at the left edge, after the 10rem side column, or at the middle. Don't add a fourth.
- **Previews:** every page has its own `opengraph-image`, drawn by `lib/card.tsx`, and its words come from `lib/meta.ts`.
- **Changing mode:** the new mode spreads in a circle from the top right corner, in 0.6 seconds.
- **Loading:** apart from the opening, nothing covers a page or plays before it, and nothing ever waits for something to load. An empty sample shows a skeleton only after a noticeable wait.
- **Motion:** besides the opening, one effect: the component list rising as you scroll to it (`Rise`). GSAP loads only when the list is close. Anything livelier belongs in a `Frame`.
- **Actions:** `site-button` once per part of a page, `site-link` for the rest.

## The components

What people install. Their values are in `registry/theme/crescent.css` and start with `cr-`.

- **Color:** royal purple for the main action, gold for highlights, soft purple for other buttons, on plain white or near black. Purple is solid, never a gradient.
- **Shape:** 6px corners. Only floating things have a shadow.
- **Type:** they inherit the project's font. Samples use a plain system font.
- **Pictures keep their own colors.** The sun is yellow and the moon is gray in every theme; only the sky behind them follows the mode.
- **Motion:** GSAP, through `registry/lib/motion.tsx`. Its hooks handle reduced motion, pausing and cleaning up. Whatever loops has a pause button.
- **Focus:** `cr-focus`.

On the site, show components only through `Frame`, which gives them a page and styles of their own. The one exception is the sun and moon toggle, which is part of the site.

## Both

- Every shade of a color keeps its hue. Shadows are tinted, never plain gray.
- A gradient eases in with several stops. Things that overlap fade as one group.
- A highlight reaches past its text, so the text stays in line with what is around it.
- Say how urgent something is in words. Quote marks hang outside the text, and zeros in code are slashed.
- Never remove the focus ring.
- Text passes WCAG AA in light and dark.
- Smallest text is 12px, no weight below 400. Button labels stay on one line.
- Nothing scrolls sideways, except inside a table or code block.
- Animate only `transform`, `opacity` and `clip-path`, and respect reduced motion.
- Full-height screens use `svh`.
- Site pages stay under 185 KB, not counting the live sample, which loads when it comes into view. React and Next are 139 KB of that.
