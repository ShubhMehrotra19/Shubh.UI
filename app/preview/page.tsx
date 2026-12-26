import { Logo, Wordmark } from "@/components/brand/Logo";
import { ModeControl } from "@/components/site/ModeControl";
import { LazySpecimens } from "./LazySpecimens";

const styles = [
  { name: "Display", className: "text-display", sample: "Made to be used", detail: "Medium, line height 0.98, tracking -5%" },
  { name: "Title", className: "text-title", sample: "Parts that fit your project", detail: "Medium, line height 1.1, tracking -3%" },
  { name: "Heading", className: "text-heading", sample: "Copy it, change it, keep it", detail: "Semibold, line height 1.35, tracking -1.2%" },
  { name: "Body", className: "text-body", sample: "Each component arrives as code in your own project, so you can read it and change anything.", detail: "Regular, line height 1.6, no tracking" },
  { name: "Small", className: "text-small", sample: "Labels, captions and links", detail: "Medium, line height 1.5, tracking 0.5%" },
];

const colors = [
  { name: "Page", className: "bg-site-page" },
  { name: "Raised", className: "bg-site-raised" },
  { name: "Line", className: "bg-site-line" },
  { name: "Quiet", className: "bg-site-quiet" },
  { name: "Ink", className: "bg-site-ink" },
];

export default function PreviewPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-28 text-body sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <Wordmark />
        <ModeControl />
      </header>

      <section aria-labelledby="site" className="pt-16 sm:pt-24">
        <h1 id="site" className="text-display">The website</h1>
        <p className="mt-6 max-w-[34rem] text-site-quiet">
          Black, gray and ivory, with square corners and one typeface. It stays quiet so the
          components bring the color.
        </p>

        <div className="mt-14 grid gap-px bg-site-line sm:grid-cols-[2fr_1fr]">
          <div className="grid min-h-64 place-items-center bg-site-ink p-8 text-site-page">
            <Wordmark className="text-5xl sm:text-7xl" />
          </div>
          <div className="flex min-h-40 items-center justify-center gap-6 bg-site-raised">
            <Logo className="size-14" />
            <Logo className="size-7" />
            <Logo className="size-4" />
          </div>
        </div>

        <ul className="mt-14 grid grid-cols-5 gap-3">
          {colors.map(({ name, className }) => (
            <li key={name} className="min-w-0 text-small">
              <div className={`h-20 border border-site-line ${className}`} />
              <span className="mt-2 block">{name}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-16 flex flex-col gap-12">
          {styles.map(({ name, className, sample, detail }) => (
            <div key={name} className="grid gap-3 md:grid-cols-[14rem_1fr] md:items-baseline md:gap-8">
              <dt>
                <span className="block text-small">{name}</span>
                <span className="block text-small text-site-quiet">{detail}</span>
              </dt>
              <dd className={`min-w-0 wrap-anywhere ${className}`}>{sample}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="components" className="pt-32">
        <h2 id="components" className="text-display">The components</h2>
        <p className="mt-6 max-w-[34rem] text-site-quiet">
          These keep their own colors, corners and spacing, and use a plain system font, just as
          they would in a new project. <a href="/preview/components" className="site-focus text-site-ink underline underline-offset-4">See all 25</a>.
        </p>
        <LazySpecimens />
      </section>
    </main>
  );
}
