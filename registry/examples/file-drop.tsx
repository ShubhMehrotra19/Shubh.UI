import { FileDrop } from "@/registry/ui/file-drop";

export default function FileDropExample() {
  return (
    <div className="max-w-md">
      <FileDrop label="Photos" name="photos" multiple accept="image/*" maxSize={5_000_000} />
    </div>
  );
}
