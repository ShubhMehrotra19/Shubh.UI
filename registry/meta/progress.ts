import type { Meta } from "./types";

const meta: Meta = {
  name: "progress",
  title: "Progress",
  group: "Display",
  purpose: "Shows how much of a task is done.",
  use: ["Uploads, exports and anything that takes more than a few seconds."],
  avoid: ["Content about to appear: use skeleton.", "Steps a person takes: use stepper."],
  related: ["skeleton", "stepper"],
  keywords: ["loading", "bar", "meter", "upload"],
};

export default meta;
