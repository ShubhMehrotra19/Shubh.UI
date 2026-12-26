import { Card } from "@/registry/ui/card";
import { Carousel } from "@/registry/ui/carousel";

const nights = [
  { title: "Moon night", description: "Craters and mountains through the refractor." },
  { title: "Rings of Saturn", description: "The best view of the year, if the sky is clear." },
  { title: "Star names", description: "Find ten stars without a telescope." },
  { title: "Sun day", description: "Spots and flares, with the solar telescope." },
];

export default function CarouselExample() {
  return (
    <div className="w-full max-w-lg">
      <Carousel aria-label="This month" slideClassName="basis-4/5 sm:basis-1/2">
        {nights.map((night) => <Card key={night.title} title={night.title} description={night.description} className="h-full" />)}
      </Carousel>
    </div>
  );
}
