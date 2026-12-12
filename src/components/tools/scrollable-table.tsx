"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollableTable({
  children,
  className,
  labelledBy,
}: {
  children: ReactNode;
  className: string;
  labelledBy: string;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(true);

  useEffect(() => {
    const region = wrapper.current;
    if (!region || typeof ResizeObserver === "undefined") return;

    const measure = () => {
      setScrollable(region.scrollWidth > region.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(region);
    const table = region.querySelector("table");
    if (table) observer.observe(table);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapper}
      className={className}
      role={scrollable ? "region" : undefined}
      aria-labelledby={scrollable ? labelledBy : undefined}
      tabIndex={scrollable ? 0 : undefined}
    >
      {children}
    </div>
  );
}
