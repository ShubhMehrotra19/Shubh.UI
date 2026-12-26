import { card, cardSize } from "@/lib/card";
import { components, findComponent } from "@/lib/registry";

export const alt = "The component's name and what it does";
export const size = cardSize;
export const contentType = "image/png";
export const generateStaticParams = () => components.map(({ name }) => ({ name }));

export default async function Image({ params }: { params: Promise<{ name: string }> }) {
  const { title, purpose } = findComponent((await params).name)!;
  return card(title, purpose);
}
