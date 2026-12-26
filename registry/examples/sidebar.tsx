import { Avatar } from "@/registry/ui/avatar";
import { Sidebar, SidebarGroup, SidebarLink } from "@/registry/ui/sidebar";

export default function SidebarExample() {
  return (
    <div className="h-96 max-w-64 overflow-hidden rounded-cr border border-cr-line">
      <Sidebar
        aria-label="App"
        className="border-e-0"
        header={<p className="px-3 pt-1 font-semibold">Hill Observatory</p>}
        footer={
          <p className="flex items-center gap-3 px-3 py-1.5 text-sm font-medium">
            <Avatar name="Asha Rao" size="sm" decorative /> Asha Rao
          </p>
        }
      >
        <SidebarGroup>
          <SidebarLink label="Tonight" href="#tonight" active />
          <SidebarLink label="Bookings" href="#bookings" detail={3} />
        </SidebarGroup>
        <SidebarGroup label="Telescopes">
          <SidebarLink label="Refractor" href="#refractor" />
          <SidebarLink label="Reflector" href="#reflector" />
          <SidebarLink label="Solar" href="#solar" />
        </SidebarGroup>
      </Sidebar>
    </div>
  );
}
