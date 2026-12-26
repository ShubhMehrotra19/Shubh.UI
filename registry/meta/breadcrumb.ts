import type { Meta } from "./types";

const meta: Meta = {
  name: "breadcrumb",
  title: "Breadcrumb",
  group: "Navigation",
  purpose: "Shows where a page sits and leads back up.",
  use: ["Pages three or more levels deep."],
  avoid: ["Steps in a process: use stepper.", "A site with one level: leave it out."],
  related: ["navigation-menu", "stepper"],
  keywords: ["path", "hierarchy"],
};

export default meta;
