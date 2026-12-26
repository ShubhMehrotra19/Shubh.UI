import { cn } from "@/registry/lib/cn";

const shapes = {
  /** A thin moon, open to the upper right. */
  plain: "M15.69 2A14 14 0 1 0 30 16.31A10.6 10.6 0 1 1 15.69 2Z",
  /** The same moon, holding a full one. */
  moon: "M17.02 2.04A14 14 0 1 0 29.96 14.98A10.4 10.4 0 1 1 17.02 2.04Z",
  /** A moon turned to the side, so it reads as the letter c. */
  letter: "M27.7 8.31A14 14 0 1 0 27.7 23.69A10.2 10.2 0 1 1 27.7 8.31Z",
};

export type LogoVariant = keyof typeof shapes;

/** The mark alone, in the text color. `mono` drops the yellow. */
export function Logo({
  variant,
  mono = false,
  className,
}: {
  variant: LogoVariant;
  mono?: boolean;
  className?: string;
}) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" fill="currentColor" className={cn("size-8 shrink-0", className)}>
      <path d={shapes[variant]} />
      {variant === "moon" && (
        <circle cx="20.6" cy="11.4" r="5.6" className={mono ? undefined : "fill-cr-moon"} />
      )}
    </svg>
  );
}

/** The mark with the name. The letter mark stands in for the first c. */
export function Wordmark({
  variant,
  mono,
  className,
}: {
  variant: LogoVariant;
  mono?: boolean;
  className?: string;
}) {
  const letter = variant === "letter";
  return (
    <span
      role="img"
      aria-label="crescent"
      className={cn(
        "inline-flex items-center text-2xl leading-none font-bold tracking-[-0.03em]",
        letter ? "gap-0" : "gap-[0.35em]",
        className
      )}
    >
      <Logo
        variant={variant}
        mono={mono}
        className={letter ? "-mr-[0.03em] size-[0.64em] translate-y-[0.09em]" : "size-[1.1em]"}
      />
      <span aria-hidden>{letter ? "rescent" : "crescent"}</span>
    </span>
  );
}
