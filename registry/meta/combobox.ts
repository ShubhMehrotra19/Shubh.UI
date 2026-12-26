import type { Meta } from "./types";

const meta: Meta = {
  name: "combobox",
  title: "Combobox",
  group: "Forms",
  purpose: "Chooses one from a long list by typing.",
  use: ["More than fifteen choices, such as countries or people."],
  avoid: [
    "Short lists: use select or radio-group.",
    "Free text that needn't match a choice: use input.",
  ],
  related: ["select", "command-menu"],
  keywords: ["searchable select", "filter", "typeahead"],
};

export default meta;
