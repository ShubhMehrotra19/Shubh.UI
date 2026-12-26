/** What a component is for. The site, the registry and the AI skill all read it. */
export type Meta = {
  name: string;
  title: string;
  group: "Actions" | "Forms" | "Overlays" | "Navigation" | "Display" | "Motion";
  /** One sentence. */
  purpose: string;
  use: string[];
  /** When something else fits better, and what that is. */
  avoid: string[];
  related: string[];
  /** Other words people use for it, for search. */
  keywords: string[];
};
