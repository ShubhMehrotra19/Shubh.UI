import { Logo, Wordmark } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { LazySpecimens } from "./LazySpecimens";

const colors: { name: string; use: string; className: string }[] = [
  { name: "Royal purple", use: "The main button", className: "bg-cr-primary text-cr-on-primary" },
  { name: "Gold", use: "Highlights and offers", className: "bg-cr-gold text-cr-on-gold" },
  { name: "Soft purple", use: "Other buttons", className: "bg-cr-soft text-cr-on-soft" },
  { name: "Ink", use: "Text", className: "bg-cr-ink text-cr-canvas" },
  { name: "Surface", use: "Fields and dialogs", className: "bg-cr-surface text-cr-ink" },
  { name: "Danger", use: "Errors and deleting", className: "bg-cr-danger text-cr-on-danger" },
];

const heading = "text-2xl font-semibold tracking-[-0.02em] sm:text-3xl";

export default function PreviewPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <Wordmark />
        <ThemeToggle />
      </header>

      <section aria-labelledby="logo" className="pt-12 sm:pt-16">
        <h1 id="logo" className={heading}>The logo</h1>
        <div className="mt-8 grid overflow-hidden rounded-cr md:grid-cols-[2fr_1fr]">
          <div className="grid min-h-72 place-items-center bg-cr-primary p-8 text-cr-on-primary">
            <Wordmark className="text-6xl sm:text-8xl" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1">
            <div className="grid min-h-36 place-items-center bg-cr-gold text-cr-on-gold">
              <Logo className="size-16" />
            </div>
            <div className="flex min-h-36 items-center justify-center gap-5 bg-cr-ink text-cr-canvas">
              <Logo className="size-10" />
              <Logo className="size-6" />
              <Logo className="size-4" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="colors" className="pt-24">
        <h2 id="colors" className={heading}>Colors</h2>
        <ul className="mt-8 grid grid-cols-2 overflow-hidden rounded-cr sm:grid-cols-3 lg:grid-cols-6">
          {colors.map(({ name, use, className }) => (
            <li key={name} className={`flex h-36 flex-col justify-end p-4 ${className}`}>
              <span className="font-semibold">{name}</span>
              <span className="text-sm">{use}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="components" className="pt-24">
        <h2 id="components" className={heading}>The first five components</h2>
        <p className="mt-3 max-w-prose text-cr-muted">
          Button, input, switch, tabs and dialog. Try them with a mouse, by touch and with the
          keyboard.
        </p>
        <LazySpecimens />
      </section>
    </main>
  );
}
