"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { Logo } from "@/components/brand/Logo";

const modeOf = (page: Document) => page.documentElement.classList.contains("dark");

export type FrameProps = {
  src: string;
  title: string;
  /** At least this tall, in pixels, so what opens inside has room. It grows with its content. */
  room: number;
  /** Left out, it follows the page. */
  mode?: "light" | "dark";
  /** Loads with the page, for a sample that is in view from the start. Others wait until they are near. */
  eager?: boolean;
  className?: string;
};

/** Live components on a page of their own, so their styles and the site's never mix. */
export function Frame({ src, title, room, mode, eager = false, className }: FrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(eager);
  const [loaded, setLoaded] = useState(0);
  const [height, setHeight] = useState(room);

  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true);
      // An eager sample may have finished before React was there to hear it.
      const inside = frame.current?.contentDocument;
      if (eager && inside?.readyState === "complete" && inside.URL !== "about:blank") setLoaded((count) => count || 1);
    }, { rootMargin: "200px" });
    if (frame.current) view.observe(frame.current);
    return () => view.disconnect();
  }, [eager]);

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
      <div className={clsx("relative border border-site-line bg-site-raised", className)}>
        {/* The sample covers this as soon as it can be drawn. */}
        {!loaded && <Logo className="site-waiting absolute top-1/2 left-1/2 size-8 -translate-1/2 noscript:hidden" />}
        <iframe
          ref={frame}
          src={near ? src : undefined}
          title={title}
          onLoad={() => near && setLoaded((count) => count + 1)}
          style={{ height }}
          className="site-focus relative block w-full"
        />
      </div>
      <noscript><a href={src} className="site-link">Open the sample</a></noscript>
    </>
  );
}
