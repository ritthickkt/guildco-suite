"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The hero object: an abstract building that builds itself. Construction lines
 * go down, the base is laid, then each volume rises from its footprint: a
 * frame first, then glass. Two volumes stay open frames, still being built.
 * It holds, clears, and goes up again.
 */

const S = 40; // one grid unit in px
const OX = 240;
const OY = 222;
const C = Math.cos(Math.PI / 6);

type P3 = [number, number, number];
const pt = ([x, y, z]: P3) => [OX + (x - y) * C * S, OY + (x + y) * 0.5 * S - z * S] as const;
const d = (pts: P3[], close = true) =>
  pts.map((p, i) => `${i ? "L" : "M"}${pt(p)[0].toFixed(1)} ${pt(p)[1].toFixed(1)}`).join(" ") + (close ? " Z" : "");

type Kind = "slab" | "glass" | "frame" | "top";
type Box = { at: P3; size: P3; kind: Kind; start: number; rise: number };

// painter's order (back to front); start and rise are seconds on the timeline
const boxes: Box[] = [
  { at: [-0.5, -0.5, 0], size: [5, 5, 0.35], kind: "slab", start: 0.5, rise: 0.8 },
  { at: [0, 0, 0.35], size: [2, 2, 4], kind: "glass", start: 1.3, rise: 1.8 },
  { at: [0, 2, 0.35], size: [1, 2, 1.5], kind: "glass", start: 2.6, rise: 1.0 },
  { at: [2, 0, 0.35], size: [2, 1, 2], kind: "glass", start: 3.3, rise: 1.2 },
  { at: [2, 1, 0.35], size: [2, 2.4, 1], kind: "frame", start: 4.2, rise: 0.9 },
  { at: [2, 0, 2.35], size: [1.6, 1, 1], kind: "frame", start: 4.9, rise: 0.9 },
  { at: [0.4, 0.4, 4.35], size: [1.2, 1.2, 1.1], kind: "top", start: 5.7, rise: 1.1 },
];
const GLAZE = 0.7; // seconds for glass to fill after a frame tops out
const BUILT = 7.5; // everything standing
const HOLD = 3.5;
const CLEAR = 0.9;
const LOOP = BUILT + HOLD + CLEAR;

const guides = [
  ...[-0.5, 4.5].map((y) => d([[-2.5, y, 0], [7, y, 0]], false)),
  ...[-0.5, 4.5].map((x) => d([[x, -2.5, 0], [x, 7, 0]], false)),
  d([[4, 0, 0.35], [4, 0, 6.4]], false),
  d([[0, 0, 4.35], [0, 0, 6.8]], false),
];

const tone = {
  slab: { top: "rgb(255 255 255 / 0.035)", right: "rgb(255 255 255 / 0.05)", left: "rgb(255 255 255 / 0.025)", edge: "rgb(255 255 255 / 0.28)" },
  glass: { top: "rgb(169 199 236 / 0.20)", right: "rgb(61 123 209 / 0.24)", left: "rgb(15 76 129 / 0.40)", edge: "rgb(226 236 250 / 0.75)" },
  top: { top: "rgb(169 199 236 / 0.32)", right: "rgb(61 123 209 / 0.38)", left: "rgb(15 76 129 / 0.55)", edge: "#a9c7ec" },
} as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;

function box(b: Box, h: number) {
  const [x, y, z] = b.at;
  const [w, dd] = b.size;
  const v = (i: number, j: number, k: number): P3 => [x + i * w, y + j * dd, z + k * h];
  const faces = {
    left: d([v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)]),
    right: d([v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)]),
    top: d([v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)]),
  };
  const corners: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const edges: [P3, P3][] = [];
  for (const k of [0, 1])
    for (let c = 0; c < 4; c++) {
      const [i, j] = corners[c];
      const [i2, j2] = corners[(c + 1) % 4];
      edges.push([v(i, j, k), v(i2, j2, k)]);
    }
  for (const [i, j] of corners) edges.push([v(i, j, 0), v(i, j, 1)]);
  return {
    faces,
    skeleton: edges.map(([a, b2]) => d([a, b2], false)).join(" "),
    joints: [0, 1].flatMap((k) => corners.map(([i, j]) => pt(v(i, j, k)))),
    rim: faces.top,
  };
}

export function Structure() {
  const [t, setT] = useState(0);
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // show the finished building, no motion
      const id = requestAnimationFrame(() => setT(BUILT));
      return () => cancelAnimationFrame(id);
    }

    let raf = 0;
    let running = true;
    let last = performance.now();
    let clock = 0;
    const tick = (now: number) => {
      clock = (clock + Math.min(now - last, 100) / 1000) % LOOP;
      last = now;
      setT(clock);
      if (running) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // pause while off screen
    const el = tiltRef.current!;
    const io = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(el);

    let praf = 0;
    const onMove = (e: PointerEvent) => {
      const rx = (e.clientY / window.innerHeight - 0.5) * -8;
      const ry = (e.clientX / window.innerWidth - 0.5) * 12;
      cancelAnimationFrame(praf);
      praf = requestAnimationFrame(() => {
        el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
    };
    window.addEventListener("pointermove", onMove);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(praf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // whole scene fades out at the end of each loop, then rebuilds
  const sceneOpacity = t > BUILT + HOLD ? 1 - clamp((t - BUILT - HOLD) / CLEAR) : 1;
  const guideOpacity = clamp(t / 0.6);

  return (
    <div className="[perspective:1200px]">
      <div ref={tiltRef} className="transition-transform duration-[900ms] ease-out-expo">
        <svg
          viewBox="0 0 480 440"
          className="w-full overflow-visible"
          role="img"
          aria-label="An abstract building constructing itself from lines, volume by volume"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            <radialGradient id="st-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#3d7bd1" stopOpacity="0.35" />
              <stop offset="1" stopColor="#3d7bd1" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx={OX} cy={OY + 2.2 * S} rx="230" ry="110" fill="url(#st-glow)" />

          <g opacity={sceneOpacity}>
            <g stroke="rgb(255 255 255 / 0.13)" strokeWidth="1" strokeDasharray="2 6" opacity={guideOpacity}>
              {guides.map((g, i) => (
                <path key={i} d={g} />
              ))}
            </g>

            {boxes.map((b, i) => {
              const p = clamp((t - b.start) / b.rise);
              if (p <= 0) return null;
              const h = b.size[2] * easeOut(p);
              const g = box(b, Math.max(h, 0.001));
              const rising = p < 1;

              if (b.kind === "frame") {
                return (
                  <g key={i}>
                    <path d={g.skeleton} stroke="#a9c7ec" strokeOpacity="0.8" strokeWidth="1.2" />
                    {g.joints.map(([x, y], j) => (
                      <rect key={j} x={x - 2} y={y - 2} width="4" height="4" fill="#a9c7ec" opacity={rising ? 0.4 : 1} />
                    ))}
                  </g>
                );
              }

              const c = tone[b.kind];
              const glaze = b.kind === "slab" ? p : clamp((t - b.start - b.rise) / GLAZE);
              return (
                <g key={i}>
                  <g opacity={glaze}>
                    <path d={g.faces.left} fill={c.left} />
                    <path d={g.faces.right} fill={c.right} />
                    <path d={g.faces.top} fill={c.top} />
                  </g>
                  {/* the frame goes up first; glass edges take over once it tops out */}
                  <path d={g.skeleton} stroke="#a9c7ec" strokeOpacity={0.6 * (1 - glaze)} strokeWidth="1" />
                  <g stroke={c.edge} strokeWidth={b.kind === "slab" ? 1 : 1.2} opacity={b.kind === "slab" ? 1 : glaze}>
                    <path d={g.faces.left} />
                    <path d={g.faces.right} />
                    <path d={g.faces.top} />
                  </g>
                  {/* the working level: a bright rim on the top face while it rises */}
                  {rising && b.kind !== "slab" && <path d={g.rim} stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.4" />}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
