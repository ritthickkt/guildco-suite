"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Site-wide Lenis smooth scrolling. Anchor links (#story etc.) glide too. */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      anchors: { offset: -96 },
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
