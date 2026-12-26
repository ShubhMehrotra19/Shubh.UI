import { RotatingWords } from "@/registry/ui/rotating-words";

export default function RotatingWordsExample() {
  return (
    <p className="text-center text-3xl leading-tight font-semibold tracking-tight">
      Tonight you can see <RotatingWords words={["the Moon", "Saturn", "Orion", "Jupiter"]} className="text-start text-cr-focus" />
    </p>
  );
}
