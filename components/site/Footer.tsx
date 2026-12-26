import { Wordmark } from "@/components/brand/Logo";
import { site } from "@/lib/site";

const pages = [
  { label: "Components", href: "/components" },
  { label: "Guide", href: "/docs" },
  { label: "Contact", href: "/contact" },
  { label: "Source", href: site.repository },
];

export function Footer() {
  const link = "site-focus inline-flex min-h-9 items-center underline-offset-4 hover:underline pointer-coarse:min-h-11";
  return (
    <footer className="mx-auto mt-32 w-full max-w-6xl px-5 pb-12 sm:px-8">
      <div className="grid items-start gap-x-16 gap-y-10 border-t lg:grid-cols-2 border-site-line pt-10">
        <Wordmark className="text-5xl sm:text-6xl" />
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 text-small sm:max-w-md">
          <nav aria-label="Footer" className="flex flex-col">
            {pages.map(({ label, href }) => <a key={href} href={href} className={link}>{label}</a>)}
          </nav>
          <div>
            <p className="flex min-h-9 items-center text-site-quiet pointer-coarse:min-h-11">Made by {site.maker.name}</p>
            <ul className="flex flex-col">
              {site.maker.links.map(({ label, href }) => <li key={href}><a href={href} className={link}>{label}</a></li>)}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
