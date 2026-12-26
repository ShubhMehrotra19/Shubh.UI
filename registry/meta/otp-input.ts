import type { Meta } from "./types";

const meta: Meta = {
  name: "otp-input",
  title: "Code input",
  group: "Forms",
  purpose: "Takes a one-time code, one character per box.",
  use: ["Codes sent by email, text message or an authenticator app."],
  avoid: ["Passwords and anything people type from memory: use input."],
  related: ["input"],
};

export default meta;
