import { Avatar, AvatarGroup } from "@/registry/ui/avatar";

export default function AvatarExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Avatar name="Asha Rao" size="lg" />
      <Avatar name="Tomas Berg" />
      <AvatarGroup max={4}>
        <Avatar name="Asha Rao" />
        <Avatar name="Tomas Berg" />
        <Avatar name="Mei Lin" />
        <Avatar name="Kofi Mensah" />
        <Avatar name="Lena Fischer" />
      </AvatarGroup>
    </div>
  );
}
