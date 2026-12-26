import { Timeline, TimelineItem } from "@/registry/ui/timeline";

export default function TimelineExample() {
  return (
    <div className="max-w-md">
      <Timeline aria-label="Order">
        <TimelineItem active title="Out for delivery" time="Today, 08:12" dateTime="2027-01-08T08:12">With you before 18:00.</TimelineItem>
        <TimelineItem title="Packed" time="Yesterday" dateTime="2027-01-07" />
        <TimelineItem title="Order received" time="5 January" dateTime="2027-01-05">One refractor telescope, 70 mm.</TimelineItem>
      </Timeline>
    </div>
  );
}
