import { card, cardSize } from "@/lib/card";

export const alt = "Say hello: Ask a question about Crescent, or suggest a component.";
export const size = cardSize;
export const contentType = "image/png";

export default function Image() {
  return card("Say hello", "Ask a question about Crescent, or suggest a component.");
}
