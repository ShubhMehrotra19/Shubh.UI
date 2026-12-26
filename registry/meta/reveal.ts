import type { Meta } from "./types";

const meta: Meta = {
  name: "reveal",
  title: "Reveal",
  group: "Motion",
  purpose: "Brings a group in, one after another, on scroll.",
  use: ["A grid or list further down a page."],
  avoid: ["Every section of a page: once or twice is plenty.", "A list that changes: use animated-list."],
  related: ["animated-list", "text-reveal"],
  keywords: ["scroll", "fade in", "stagger", "gsap", "aos"],
};

export default meta;
