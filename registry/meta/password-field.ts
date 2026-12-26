import type { Meta } from "./types";

const meta: Meta = {
  name: "password-field",
  title: "Password field",
  group: "Forms",
  purpose: "Takes a password, which can be shown while typing.",
  use: ["Signing in, and choosing a new password."],
  avoid: ["Codes sent by email or text: use otp-input."],
  related: ["input", "otp-input"],
  keywords: ["secret", "sign in", "login", "reveal"],
};

export default meta;
