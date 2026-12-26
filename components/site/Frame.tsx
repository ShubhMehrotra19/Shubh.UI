"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

const modeOf = (page: Document) => page.documentElement.classList.contains("dark");

export type FrameProps = {
  src: string;
  title: string;
  /** At least this tall, in pixels, so what opens inside has room. It grows with its content. */
  room: number;
  /** Left out, it follows the page. */
  mode?: "light" | "dark";
  className?: string;
};

/** Live components on a page of their own, so their styles and the site's never mix. */
export function Frame({ src, title, room, mode, className }: FrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [height, setHeight] = useState(room);

  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "200px" });
    if (frame.current) view.observe(frame.current);
    return () => view.disconnect();
  }, []);

  useEffect(() => {
    const inside = frame.current?.contentDocument;
    if (!loaded || !inside?.body) return;
    const paint = () => inside.documentElement.classList.toggle("dark", mode ? mode === "dark" : modeOf(document));
    paint();
    const page = new MutationObserver(paint);
    page.observe(document.documentElement, { attributeFilter: ["class"] });
    const content = inside.querySelector("main");
    const size = new ResizeObserver(() => setHeight(Math.max(room, Math.ceil(content?.getBoundingClientRect().height ?? 0))));
    if (content) size.observe(content);
    return () => {
      page.disconnect();
      size.disconnect();
    };
  }, [loaded, mode, room]);

  return (
    <>
      <iframe
        ref={frame}
        src={near ? src : undefined}
        title={title}
        onLoad={() => near && setLoaded((count) => count + 1)}
        style={{ height: height + 2 }} // And its own border.
        className={clsx("site-focus block w-full border border-site-line bg-site-raised", className)}
      />
      <noscript><a href={src} className="site-link">Open the sample</a></noscript>
    </>
  );
}
