import "server-only";
import data from "@/registry.json";
import type { Meta } from "@/registry/meta/types";

export type Prop = { name: string; type: string; required: boolean; fallback: string | null; about: string };
export type Part = { name: string; about: string; props: Prop[]; native: boolean };
export type File = { path: string; code: string };
export type Component = Meta & {
  /** npm packages it uses. */
  packages: string[];
  /** Other components that come with it. */
  needs: string[];
  /** Components its example uses that don't come with it. */
  alongside: string[];
  parts: Part[];
  functions: { name: string; signature: string; about: string }[];
  /** What the type names in props stand for. */
  types: { name: string; code: string }[];
  /** Its own file first, then everything it needs, as they sit in a user's project. */
  files: File[];
  example: string;
};

export const theme = data.theme;
export const components = data.components as Component[];
export const groups = [...new Set(components.map((component) => component.group))];
export const findComponent = (name: string) => components.find((component) => component.name === name);
