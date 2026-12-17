"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";

let lenis: Lenis | null = null;

/**
 * Inertial smooth scrolling for the public site. Disabled for reduced-motion users,
 * paused while dialogs lock the page (mobile menu, search), and reset on navigation.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -96 }, autoRaf: true });
    document.documentElement.classList.add("lenis");

    // Radix dialogs lock scrolling on <body>; mirror that so the page doesn't move underneath.
    const sync = () => {
      const locked = document.body.hasAttribute("data-scroll-locked") || getComputedStyle(document.body).overflow === "hidden";
      if (locked) lenis?.stop();
      else lenis?.start();
    };
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { attributes: true, attributeFilter: ["style", "data-scroll-locked", "class"] });

    return () => {
      mo.disconnect();
      lenis?.destroy();
      lenis = null;
      document.documentElement.classList.remove("lenis");
    };
  }, []);

  useEffect(() => {
    if (!window.location.hash) lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
