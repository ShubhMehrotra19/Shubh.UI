import { Logo, Wordmark, type LogoVariant } from "@/components/brand/Logo";
import { LazySpecimens } from "./LazySpecimens";
import { ThemeSwitch } from "./ThemeSwitch";

const logos: { variant: LogoVariant; name: string; note: string }[] = [
  { variant: "plain", name: "A. Plain crescent", note: "The simplest. One shape, one color." },
  { variant: "moon", name: "B. Crescent and moon", note: "Uses the yellow, so it stands out most." },
  { variant: "letter", name: "C. The letter c", note: "The moon is the first letter of the name." },
];

const colors: { name: string; use: string; className: string }[] = [
  { name: "Primary", use: "The main button", className: "bg-cr-primary text-cr-on-primary" },
  { name: "Moon", use: "Small highlights", className: "bg-cr-moon text-cr-on-moon" },
  { name: "Ink", use: "Text", className: "bg-cr-ink text-cr-surface" },
  { name: "Subtle", use: "Quiet buttons", className: "bg-cr-subtle text-cr-ink" },
  { name: "Surface", use: "Fields and dialogs", className: "bg-cr-surface text-cr-ink" },
  { name: "Danger", use: "Errors and deleting", className: "bg-cr-danger text-cr-on-danger" },
];

const heading = "text-2xl font-semibold tracking-[-0.02em] sm:text-3xl";

export default function PreviewPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <h1 className="text-lg font-semibold">Crescent preview</h1>
        <ThemeSwitch />
      </header>

      <section aria-labelledby="logos" className="pt-12 sm:pt-16">
        <h2 id="logos" className={heading}>Choose a logo</h2>
        <ul className="mt-10 grid gap-x-10 gap-y-16 md:grid-cols-3">
          {logos.map(({ variant, name, note }) => (
            <li key={variant} className="min-w-0">
              <Logo variant={variant} className="-ml-2 size-28 text-cr-primary sm:size-36 [.dark_&]:text-cr-ink" />
              <Wordmark variant={variant} className="mt-10 flex text-4xl" />
              <div className="mt-8 flex items-center gap-5">
                <Logo variant={variant} className="size-8" />
                <Logo variant={variant} className="size-6" />
                <Logo variant={variant} className="size-4" />
                <Wordmark variant={variant} mono className="ml-2 text-lg" />
              </div>
              <h3 className="mt-8 font-semibold">{name}</h3>
              <p className="mt-1 text-sm text-cr-muted">{note}</p>
            </li>
          ))}
        </ul>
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
