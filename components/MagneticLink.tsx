"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

export function MagneticLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  function handlePointerMove(event: PointerEvent<HTMLAnchorElement>) {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    event.currentTarget.style.setProperty("--magnetic-x", `${x * 0.12}px`);
    event.currentTarget.style.setProperty("--magnetic-y", `${y * 0.12}px`);
  }

  function reset(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.setProperty("--magnetic-x", "0px");
    event.currentTarget.style.setProperty("--magnetic-y", "0px");
  }

  return (
    <Link
      href={href}
      className={`magnetic-link ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
    >
      {children}
    </Link>
  );
}
