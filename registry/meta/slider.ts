import type { Meta } from "./types";

const meta: Meta = {
  name: "slider",
  title: "Slider",
  group: "Forms",
  purpose: "Sets a number by feel, within limits.",
  use: ["Volume, brightness, zoom and other values where close is good enough."],
  avoid: ["Exact numbers, such as a price or an age: use input."],
  related: ["input"],
  keywords: ["range", "volume"],
};

export default meta;
