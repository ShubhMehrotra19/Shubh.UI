import type { Metadata } from "next";
import { Bookings } from "./Bookings";

export const metadata: Metadata = { title: "Observatory bookings, a Crescent sample" };

export default function ScenePage() {
  return <Bookings />;
}
