import { LineDraw } from "@/registry/ui/line-draw";

const stars = [[30, 40], [80, 22], [122, 52], [168, 60], [186, 112], [256, 120], [262, 66]];

export default function LineDrawExample() {
  return (
    <LineDraw label="The Big Dipper" viewBox="0 0 290 150">
      <path d="M30 40 80 22 122 52 168 60 186 112 256 120 262 66 168 60" />
      {stars.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" stroke="none" className="fill-cr-gold" />)}
    </LineDraw>
  );
}
