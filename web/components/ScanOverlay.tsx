"use client";
import { useEffect, useState } from "react";

const STEPS = ["Locating face", "Mapping landmarks", "Measuring proportions", "Reading skin texture", "Building your plan"];

/** Futuristic "scanning" overlay on top of the preview while the model works. */
export function ScanOverlay() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="scanline" />
      <svg viewBox="0 0 300 400" className="absolute inset-0 h-full w-full opacity-70" preserveAspectRatio="none">
        <ellipse cx="150" cy="190" rx="85" ry="115" fill="none" stroke="var(--color-accent)" strokeWidth="1" strokeDasharray="4 6" />
        {[[110, 150], [190, 150], [150, 190], [120, 245], [180, 245], [150, 285], [82, 190], [218, 190]].map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r="3" fill="var(--color-accent)" className="dot-pulse" style={{ animationDelay: `${k * 150}ms` }} />
        ))}
        <path d="M110 150 L190 150 L150 190 Z M120 245 L180 245 L150 285 Z M82 190 L150 190 L218 190" fill="none" stroke="var(--color-accent)" strokeWidth="0.8" />
        {[[20, 20, 1, 1], [280, 20, -1, 1], [20, 380, 1, -1], [280, 380, -1, -1]].map(([x, y, dx, dy], k) => (
          <path key={k} d={`M${x} ${y + dy * 24} L${x} ${y} L${x + dx * 24} ${y}`} fill="none" stroke="var(--color-accent)" strokeWidth="2" />
        ))}
      </svg>
      <p className="mono absolute bottom-3 left-3 rounded-sm bg-bg/80 px-2 py-1 text-xs uppercase text-accent">{STEPS[i]}…</p>
    </div>
  );
}
