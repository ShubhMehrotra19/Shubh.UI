import { Wordmark } from "@/components/brand/Logo";
import { ModeControl } from "@/components/site/ModeControl";
import { site } from "@/lib/site";

const links = [
  { label: "Components", href: "/components" },
  { label: "Guide", href: "/docs" },
  { label: "GitHub", href: site.repository },
];

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-3 sm:gap-x-8 px-5 py-6 sm:px-8">
      <a href="/" className="site-focus"><Wordmark /></a>
      <nav aria-label="Main" className="order-last flex w-full gap-6 text-small md:order-none md:w-auto">
        {links.map(({ label, href }) => (
          <a key={href} href={href} className="site-focus inline-flex h-9 items-center underline-offset-4 hover:underline pointer-coarse:h-11">{label}</a>
        ))}
      </nav>
      <div className="ml-auto"><ModeControl /></div>
    </header>
  );
}
