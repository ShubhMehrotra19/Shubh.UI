import type { Meta } from "./types";

const meta: Meta = {
  name: "animated-list",
  title: "Animated list",
  group: "Motion",
  purpose: "Slides items to their new places when a list changes.",
  use: ["Queues, rankings and to-do lists that change in view."],
  avoid: ["Long lists that change all at once: let them change plainly."],
  related: ["reveal", "data-table"],
  keywords: ["flip", "reorder", "sort", "transition group", "gsap"],
};

export default meta;
