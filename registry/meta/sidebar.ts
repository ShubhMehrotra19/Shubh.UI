import type { Meta } from "./types";

const meta: Meta = {
  name: "sidebar",
  title: "Sidebar",
  group: "Navigation",
  purpose: "Lists the pages of an app down its side.",
  use: ["Apps and dashboards with more pages than a header can hold. On phones, put it in a drawer."],
  avoid: ["A website with a few sections: use navigation-menu."],
  related: ["navigation-menu", "drawer"],
  keywords: ["navigation", "dashboard", "side nav", "layout"],
};

export default meta;
