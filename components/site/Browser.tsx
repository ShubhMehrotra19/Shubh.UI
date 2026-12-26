"use client";

import { useEffect, useRef, useState } from "react";
import { Frame } from "@/components/site/Frame";

type Item = { name: string; title: string; group: string; purpose: string; keywords: string[]; room: number };

/** The list of components, a search over it, and beside it the one being pointed at. */
export function Browser({ items }: { items: Item[] }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(items[0]);
  const [wide, setWide] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const screen = matchMedia("(min-width: 64rem) and (hover: hover)");
    const update = () => setWide(screen.matches);
    update();
    screen.addEventListener("change", update);
    return () => {
      clearTimeout(timer.current);
      screen.removeEventListener("change", update);
    };
  }, []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter(({ title, name, group, purpose, keywords }) => {
    const text = `${title} ${name} ${group} ${purpose} ${keywords.join(" ")}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  // While searching, shows the first match unless another is being pointed at.
  const seen = found.includes(shown) || !found.length ? shown : found[0];
  const groups = [...new Set(found.map((item) => item.group))];

  function point(item: Item) {
    clearTimeout(timer.current);
    // A short wait, so crossing the list doesn't load everything on the way.
    timer.current = setTimeout(() => setShown(item), 120);
  }

  return (
    <div className="mt-10 grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div>
        <label htmlFor="search" className="text-small">Search</label>
        <input
          id="search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="site-focus mt-1 block h-12 w-full rounded-none border-b-2 border-site-ink bg-transparent text-heading"
        />
        <p role="status" className="mt-2 min-h-[1.5em] text-small text-site-quiet">
          {words.length > 0 && (found.length ? `${found.length} found` : "Nothing by that name. Try what it does, such as date or menu.")}
        </p>
        {groups.map((group) => (
          <section key={group} aria-labelledby={group} className="mt-10">
            <h2 id={group} className="text-small text-site-quiet">{group}</h2>
            <ul className="mt-2 border-t border-site-line">
              {found.filter((item) => item.group === group).map((item) => (
                <li key={item.name} className="border-b border-site-line">
                  <a
                    href={`/components/${item.name}`}
                    onPointerEnter={() => point(item)}
                    onFocus={() => point(item)}
                    className="group site-focus block py-4"
                  >
                    <span className="block text-heading underline-offset-4 group-hover:underline">{item.title}</span>
                    <span className="block text-small text-site-quiet">{item.purpose}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {wide && (
        <div className="sticky top-8 self-start pt-6">
          <p className="mb-2 text-small">{seen.title}</p>
          <Frame eager key={seen.name} src={`/sample/${seen.name}`} title={`${seen.title} sample`} room={Math.max(seen.room, 460)} />
        </div>
      )}
    </div>
  );
}
