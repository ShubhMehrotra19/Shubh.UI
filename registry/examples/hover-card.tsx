import { Avatar } from "@/registry/ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/ui/hover-card";

export default function HoverCardExample() {
  return (
    <p className="text-sm">
      Comet names come from the people who find them, such as{" "}
      <HoverCard>
        <HoverCardTrigger href="https://en.wikipedia.org/wiki/Caroline_Herschel">Caroline Herschel</HoverCardTrigger>
        <HoverCardContent>
          <span className="flex items-start gap-3">
            <Avatar name="Caroline Herschel" decorative />
            <span className="min-w-0">
              <span className="block font-semibold">Caroline Herschel</span>
              <span className="mt-1 block leading-relaxed text-cr-muted">Astronomer, 1750 to 1848. She discovered several comets.</span>
            </span>
          </span>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}
