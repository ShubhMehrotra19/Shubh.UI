import { Stat } from "@/registry/ui/stat";

export default function StatExample() {
  return (
    <dl className="grid w-full gap-8 sm:grid-cols-3">
      <Stat label="Clear nights" value="18" change="+4" direction="up" detail="since last month" />
      <Stat label="Visitors" value="1,204" change="-6%" direction="down" detail="since last month" />
      <Stat label="Average wait" value="7 min" />
    </dl>
  );
}
