import { Marquee } from "@/registry/ui/marquee";

const objects = ["Orion Nebula", "Pleiades", "Andromeda", "Ring Nebula", "Saturn", "Albireo"];

export default function MarqueeExample() {
  return (
    <Marquee aria-label="In view this week">
      {objects.map((name) => <span key={name} className="text-xl font-semibold whitespace-nowrap">{name}</span>)}
    </Marquee>
  );
}
