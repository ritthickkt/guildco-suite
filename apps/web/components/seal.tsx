"use client";

import { useEffect, useRef } from "react";

/**
 * The brand object: a guild hallmark. Guilds stamped approved work with their
 * mark; here the seal carries the guild& wordmark, the open ampersand that
 * anyone who contributes completes. Lit from below by the horizon, it tilts toward the pointer.
 */
export function Seal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const rx = (e.clientY / window.innerHeight - 0.5) * -14;
      const ry = (e.clientX / window.innerWidth - 0.5) * 18;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const ring = "GUILD&  ·  OPEN SOURCE  ·  BUILT BY ITS COMMUNITY  ·  ";

  return (
    <div className="[perspective:1200px]">
      <div
        ref={ref}
        className="transition-transform duration-[900ms] ease-out-expo [transform-style:preserve-3d]"
      >
        <svg
          viewBox="0 0 480 520"
          className="float w-full"
          role="img"
          aria-label="The guild& hallmark: the wordmark inside a seal"
        >
          <defs>
            <radialGradient id="s-disc" cx="0.5" cy="0.85" r="0.85">
              <stop offset="0" stopColor="#3d7bd1" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#0f4c81" stopOpacity="0.55" />
              <stop offset="1" stopColor="#0b1220" stopOpacity="0.9" />
            </radialGradient>
            <linearGradient id="s-rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.12" />
              <stop offset="0.7" stopColor="#b5cff2" stopOpacity="0.5" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="s-ringfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.09" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="s-glyph" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6f9fe" />
              <stop offset="1" stopColor="#c4d9f5" />
            </linearGradient>
            <linearGradient id="s-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="s-shadow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#3d7bd1" stopOpacity="0.5" />
              <stop offset="1" stopColor="#3d7bd1" stopOpacity="0" />
            </radialGradient>
            <path id="s-ringpath" d="M240 240 m-168 0 a168 168 0 1 1 336 0 a168 168 0 1 1 -336 0" />
          </defs>

          <ellipse cx="240" cy="492" rx="170" ry="20" fill="url(#s-shadow)" />

          {/* outer rim */}
          <circle cx="240" cy="240" r="206" fill="url(#s-ringfill)" stroke="url(#s-rim)" strokeWidth="1.5" />
          {/* ring text, set like a stamped hallmark */}
          <text
            fill="#dbe7f8"
            fillOpacity="0.75"
            fontSize="17"
            fontWeight="700"
            style={{ fontFamily: "var(--font-satoshi)" }}
          >
            {/* exactly one pass around the ring: circumference of r=168 */}
            <textPath href="#s-ringpath" startOffset="0" textLength={1052} lengthAdjust="spacing">
              {ring}
            </textPath>
          </text>
          {/* inner disc */}
          <circle cx="240" cy="240" r="146" fill="url(#s-disc)" stroke="url(#s-rim)" strokeWidth="1.5" />
          {/* the wordmark: "guild" ending on the open ampersand */}
          <text
            x="240"
            y="236"
            textAnchor="middle"
            dominantBaseline="central"
            fill="url(#s-glyph)"
            fontSize="76"
            fontWeight="800"
            letterSpacing="-2.6"
            style={{ fontFamily: "var(--font-satoshi)" }}
          >
            guild<tspan fill="#a9c7ec">&amp;</tspan>
          </text>
          {/* glass sheen across the whole seal */}
          <path d="M60 170 A206 206 0 0 1 380 70 L320 150 A146 146 0 0 0 110 210 Z" fill="url(#s-sheen)" />
        </svg>
      </div>
    </div>
  );
}
