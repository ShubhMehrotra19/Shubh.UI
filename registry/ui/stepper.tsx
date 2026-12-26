import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

export type StepperProps = {
  steps: { label: string; description?: string }[];
  /** The step someone is on, counted from 0. Steps before it are done. Pass `steps.length` when all are. */
  current: number;
  "aria-label"?: string;
  className?: string;
};

/** How far someone is through steps that go in order. Stands in a row where there is room. */
export function Stepper({ steps, current, "aria-label": name = "Steps", className }: StepperProps) {
  return (
    <div className={cn("@container w-full min-w-0", className)}>
      <ol aria-label={name} className="flex flex-col @xl:flex-row @xl:gap-4">
        {steps.map(({ label, description }, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={index} aria-current={active ? "step" : undefined} className="group relative flex min-w-0 flex-1 gap-3 pb-6 last:pb-0 @xl:flex-col @xl:pb-0">
              {index < steps.length - 1 && (
                <span aria-hidden className={cn("absolute top-9 bottom-1 left-4 w-px rtl:right-4 rtl:left-auto @xl:start-11 @xl:-end-1 @xl:top-4 @xl:bottom-auto @xl:h-px @xl:w-auto", done ? "bg-cr-primary" : "bg-cr-line")} />
              )}
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold tabular-nums",
                  done && "border-cr-primary bg-cr-primary text-cr-on-primary",
                  active && "border-2 border-cr-focus text-cr-ink",
                  !done && !active && "border-cr-control text-cr-muted"
                )}
              >
                {done ? <Icon name="check" /> : index + 1}
              </span>
              <span className="min-w-0 pt-1 text-sm wrap-anywhere @xl:pt-0">
                <span className={cn("block font-semibold", active || done ? "text-cr-ink" : "text-cr-muted")}>{label}</span>
                {description && <span className="mt-0.5 block text-cr-muted">{description}</span>}
                {done && <span className="sr-only">Done</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
