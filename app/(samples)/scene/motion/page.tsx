import type { Metadata } from "next";
import { Moons } from "./Moons";

export const metadata: Metadata = { title: "Jupiter's moons, a Crescent sample" };

export default function MotionScenePage() {
  return <Moons />;
}
