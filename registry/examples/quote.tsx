import { Avatar } from "@/registry/ui/avatar";
import { Quote } from "@/registry/ui/quote";

export default function QuoteExample() {
  return (
    <Quote by="Sarah Williams" about="From the poem The Old Astronomer" picture={<Avatar name="Sarah Williams" decorative />} className="max-w-md">
      I have loved the stars too fondly to be fearful of the night.
    </Quote>
  );
}
