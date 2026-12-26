import { NavigationMenu, NavigationMenuItem, NavigationMenuLink } from "@/registry/ui/navigation-menu";

export default function NavigationMenuExample() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuItem label="Visit">
        <NavigationMenuLink href="#hours" title="Opening hours" description="When the dome is open" />
        <NavigationMenuLink href="#groups" title="Groups" description="Schools and clubs" />
        <NavigationMenuLink href="#access" title="Getting here" description="Bus, bike and parking" />
      </NavigationMenuItem>
      <NavigationMenuItem label="Tonight">
        <NavigationMenuLink href="#sky" title="Sky tonight" description="What you can see, hour by hour" />
        <NavigationMenuLink href="#weather" title="Weather" description="Clouds over the hill" />
      </NavigationMenuItem>
      <NavigationMenuItem label="Shop" href="#shop" />
    </NavigationMenu>
  );
}
