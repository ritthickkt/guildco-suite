"use client";

import { useEffect, useRef } from "react";

/**
 * The hero object: a constellation of contributors. Makers (dots) link to each
 * other and to the open ampersand at the centre; every so often a pulse travels
 * in from the edge, an idea or contribution arriving. Nodes drift slowly.
 */

type Node = { x: number; y: number; r: number; tone: "ink" | "dim" | "blue"; amp: number; ph: number };

const CX = 240;
const CY = 210;

// two loose rings, squashed vertically, with deterministic jitter so SSR and client agree
function ring(count: number, rx: number, ry: number, start: number, seed: number): Node[] {
  return Array.from({ length: count }, (_, i) => {
    const j = Math.sin((i + 1) * 12.9898 + seed) * 43758.5453;
    const rand = j - Math.floor(j);
    const a = start + (i / count) * Math.PI * 2 + (rand - 0.5) * 0.35;
    const k = 0.9 + rand * 0.2;
    return {
      x: CX + Math.cos(a) * rx * k,
      y: CY + Math.sin(a) * ry * k,
      r: 2.6 + rand * 3,
      tone: i % 4 === 1 ? "blue" : rand > 0.55 ? "ink" : "dim",
      amp: 3 + rand * 5,
      ph: rand * Math.PI * 2,
    };
  });
}

const inner = ring(6, 104, 78, -Math.PI / 2, 1);
const outer = ring(11, 205, 150, -Math.PI / 2 + 0.3, 7);
const nodes: Node[] = [...inner, ...outer];
const I = (i: number) => i; // index into nodes
const O = (i: number) => inner.length + i;

// edges between makers; -1 is the centre
const edges: [number, number][] = [
  ...inner.map((_, i) => [-1, I(i)] as [number, number]),
  ...inner.map((_, i) => [I(i), I((i + 1) % inner.length)] as [number, number]),
  ...outer.map((n, i) => {
    // link each outer maker to its nearest inner maker
    let best = 0;
    let bd = Infinity;
    inner.forEach((m, k) => {
      const d = (m.x - n.x) ** 2 + (m.y - n.y) ** 2;
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    return [O(i), I(best)] as [number, number];
  }),
  ...outer.filter((_, i) => i % 3 !== 2).map((_, i) => [O(i), O((i + 1) % outer.length)] as [number, number]),
];

// pulse routes: outer maker -> its inner maker -> centre
const routes = outer.map((_, i) => {
  const e = edges.find(([a]) => a === O(i))!;
  return [O(i), e[1], -1];
});

const fill = { ink: "#f5f4f1", dim: "#8b8c94", blue: "#a9c7ec" } as const;

export function Constellation() {
  const svgRef = useRef<SVGSVGElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const tilt = tiltRef.current;
    if (!svg || !tilt) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dots = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-node]"));
    const lines = Array.from(svg.querySelectorAll<SVGLineElement>("[data-edge]"));
    const pulse = svg.querySelector<SVGCircleElement>("[data-pulse]")!;
    const pos = nodes.map((n) => ({ x: n.x, y: n.y }));
    const at = (i: number) => (i === -1 ? { x: CX, y: CY } : pos[i]);

    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    const PULSE_MS = 2600;

    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      nodes.forEach((n, i) => {
        pos[i].x = n.x + Math.sin(t * 0.5 + n.ph) * n.amp;
        pos[i].y = n.y + Math.cos(t * 0.4 + n.ph * 1.3) * n.amp * 0.8;
        dots[i].setAttribute("cx", pos[i].x.toFixed(2));
        dots[i].setAttribute("cy", pos[i].y.toFixed(2));
      });
      edges.forEach(([a, b], k) => {
        const p = at(a);
        const q = at(b);
        lines[k].setAttribute("x1", p.x.toFixed(2));
        lines[k].setAttribute("y1", p.y.toFixed(2));
        lines[k].setAttribute("x2", q.x.toFixed(2));
        lines[k].setAttribute("y2", q.y.toFixed(2));
      });

      // one contribution travelling in at a time, then a short rest
      const cycle = (now - t0) / (PULSE_MS + 900);
      const route = routes[Math.floor(cycle * 7) % routes.length];
      const f = Math.min(1, ((cycle % 1) * (PULSE_MS + 900)) / PULSE_MS);
      const eased = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      const seg = eased < 0.5 ? 0 : 1;
      const local = seg === 0 ? eased * 2 : (eased - 0.5) * 2;
      const p = at(route[seg]);
      const q = at(route[seg + 1]);
      pulse.setAttribute("cx", (p.x + (q.x - p.x) * local).toFixed(2));
      pulse.setAttribute("cy", (p.y + (q.y - p.y) * local).toFixed(2));
      pulse.setAttribute("opacity", f >= 1 ? "0" : String(Math.sin(f * Math.PI) * 0.95));

      if (visible) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // pause when off screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    });
    io.observe(svg);

    // gentle parallax toward the pointer
    let praf = 0;
    const onMove = (e: PointerEvent) => {
      const rx = (e.clientY / window.innerHeight - 0.5) * -8;
      const ry = (e.clientX / window.innerWidth - 0.5) * 12;
      cancelAnimationFrame(praf);
      praf = requestAnimationFrame(() => {
        tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
    };
    window.addEventListener("pointermove", onMove);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(praf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="[perspective:1200px]">
      <div ref={tiltRef} className="transition-transform duration-[900ms] ease-out-expo">
        <svg
          ref={svgRef}
          viewBox="0 0 480 420"
          className="w-full overflow-visible"
          role="img"
          aria-label="A constellation of contributors linked to the guild& ampersand at the centre"
        >
          <defs>
            <radialGradient id="c-core" cx="0.5" cy="0.8" r="0.8">
              <stop offset="0" stopColor="#3d7bd1" />
              <stop offset="0.55" stopColor="#0f4c81" />
              <stop offset="1" stopColor="#0b1220" />
            </radialGradient>
            <radialGradient id="c-halo" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#3d7bd1" stopOpacity="0.45" />
              <stop offset="1" stopColor="#3d7bd1" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="c-rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.1" />
              <stop offset="1" stopColor="#b5cff2" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="c-glyph" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6f9fe" />
              <stop offset="1" stopColor="#c4d9f5" />
            </linearGradient>
          </defs>

          <circle cx={CX} cy={CY} r="120" fill="url(#c-halo)" />

          <g strokeLinecap="round">
            {edges.map(([a, b], k) => {
              const p = a === -1 ? { x: CX, y: CY } : nodes[a];
              const q = nodes[b];
              const toCore = a === -1;
              return (
                <line
                  key={k}
                  data-edge
                  x1={p.x}
                  y1={p.y}
                  x2={q.x}
                  y2={q.y}
                  stroke={toCore ? "#a9c7ec" : "#ffffff"}
                  strokeOpacity={toCore ? 0.32 : 0.11}
                  strokeWidth={toCore ? 1.4 : 1}
                />
              );
            })}
          </g>

          {nodes.map((n, i) => (
            <circle
              key={i}
              data-node
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={fill[n.tone]}
              fillOpacity={n.tone === "dim" ? 0.7 : 1}
            />
          ))}

          <circle data-pulse cx={CX} cy={CY} r="3.5" fill="#ffffff" opacity="0" />

          {/* the open ampersand at the centre */}
          <circle cx={CX} cy={CY} r="46" fill="url(#c-core)" stroke="url(#c-rim)" strokeWidth="1.5" />
          <text
            x={CX}
            y={CY + 2}
            textAnchor="middle"
            dominantBaseline="central"
            fill="url(#c-glyph)"
            fontSize="58"
            fontWeight="800"
            style={{ fontFamily: "var(--font-satoshi)" }}
          >
            &amp;
          </text>
        </svg>
      </div>
    </div>
  );
}
