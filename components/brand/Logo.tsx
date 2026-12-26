/** A crescent turned to the side, so it is a moon and the letter c at once. */
export const shape = "M28.73 10.18A14 14 0 1 0 28.73 21.82A10 10 0 1 1 28.73 10.18Z";

/** The mark alone, in the text color. */
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" fill="currentColor" className={`shrink-0 ${className}`}>
      <path d={shape} />
    </svg>
  );
}

/** The name, with the mark as its first letter. Set the size with a text size. */
export function Wordmark({ className = "text-2xl" }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="crescent"
      className={`inline-flex items-center leading-none font-bold tracking-[-0.03em] ${className}`}
    >
      <Logo className="-mr-[0.02em] size-[0.66em] translate-y-[0.085em]" />
      <span aria-hidden>rescent</span>
    </span>
  );
}
