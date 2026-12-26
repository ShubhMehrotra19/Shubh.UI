import { Avatar } from "@/registry/ui/avatar";
import { Orbit } from "@/registry/ui/orbit";

const team = ["Asha Rao", "Tom Berg", "Mina Lee", "Omar Aziz", "Eva Novak"];

export default function OrbitExample() {
  return (
    <Orbit aria-label="The people around the telescope" center={<p className="text-center text-lg font-semibold">Hill<br />Observatory</p>}>
      {team.map((name) => <Avatar key={name} name={name} size="lg" />)}
    </Orbit>
  );
}
