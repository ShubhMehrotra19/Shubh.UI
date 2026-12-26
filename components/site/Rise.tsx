"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Brings the rows of a list in as they are scrolled to. GSAP is fetched only when
 * the list is close, so it never adds to the first load. Rows already on screen
 * stay as they are, and without scripts everything simply shows.
 */
export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  const list = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (!element || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    let undo = () => {};
    let gone = false;
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const gsap = await import("gsap").then((module) => module.gsap, () => null);
      if (!gsap || gone) return;
      const rows = [...element.children].filter((row) => row.getBoundingClientRect().top > innerHeight);
      const view = new IntersectionObserver((entries) => {
        const here = entries.filter((row) => row.isIntersecting).map((row) => row.target);
        if (!here.length) return;
        // Rows someone jumped past just show.
        const passed = rows.slice(0, rows.indexOf(here[0])).filter((row) => row.getBoundingClientRect().bottom < 0);
        gsap.set(passed, { clearProps: "opacity,transform" });
        [...passed, ...here].forEach((row) => view.unobserve(row));
        gsap.to(here, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, clearProps: "opacity,transform" });
      });
      gsap.set(rows, { opacity: 0, y: 24 });
      rows.forEach((row) => view.observe(row));
      undo = () => {
        view.disconnect();
        gsap.killTweensOf(rows);
        gsap.set(rows, { clearProps: "opacity,transform" });
      };
    }, { rootMargin: "600px" });
    near.observe(element);
    return () => {
      gone = true;
      near.disconnect();
      undo();
    };
  }, []);

  return <dl ref={list} className={`print:*:opacity-100! ${className ?? ""}`}>{children}</dl>;
}
