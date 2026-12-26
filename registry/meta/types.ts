/** What a component is for. The site, the registry and the AI skill all read it. */
export type Meta = {
  name: string;
  title: string;
  group: "Actions" | "Forms" | "Overlays" | "Display";
  /** One sentence. */
  purpose: string;
  use: string[];
  /** When something else fits better, and what that is. */
  avoid: string[];
  related: string[];
};
