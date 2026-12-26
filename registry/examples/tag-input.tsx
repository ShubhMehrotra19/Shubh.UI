import { TagInput } from "@/registry/ui/tag-input";

export default function TagInputExample() {
  return (
    <div className="max-w-sm">
      <TagInput label="Topics" name="topics" defaultValue={["Moon", "Telescopes"]} max={5} hint="Press Enter after each one. Up to five." />
    </div>
  );
}
