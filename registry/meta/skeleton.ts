import type { Meta } from "./types";

const meta: Meta = {
  name: "skeleton",
  title: "Skeleton",
  group: "Display",
  purpose: "Holds the place of content while it loads.",
  use: ["Loads of about a second or more, in the shape of what will appear."],
  avoid: [
    "A button that is working: use its `busy`.",
    "Loads that take an instant: show nothing.",
  ],
  related: ["data-table", "button"],
  keywords: ["loading", "placeholder", "shimmer"],
};

export default meta;
