import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/brand/Logo";
import { ModeControl } from "@/components/site/ModeControl";
import Gallery from "./Gallery";

export const metadata: Metadata = { title: "Building blocks, Crescent UI preview" };

export default function BuildingBlocksPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-28 text-body sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <Link href="/preview" className="site-focus"><Wordmark /></Link>
        <ModeControl />
      </header>
      <h1 className="pt-16 text-display sm:pt-24">Building blocks</h1>
      <p className="mt-6 max-w-[34rem] text-site-quiet">
        All 25, each with a working example. Press, type and drag them.
      </p>
      <Gallery />
    </main>
  );
}
