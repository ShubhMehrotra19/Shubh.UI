import { Rating, Stars } from "@/registry/ui/rating";

export default function RatingExample() {
  return (
    <div className="flex flex-col gap-6">
      <Rating label="How was your visit?" name="visit" />
      <p className="flex items-center gap-2 text-sm">
        <Stars value={4.5} /> 4.5, your last visit
      </p>
    </div>
  );
}
