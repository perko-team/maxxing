"use client";
import { useEffect, useState } from "react";

const STEPS = ["Reading your photo", "Looking at skin and hair", "Comparing with your answers", "Estimating your potential", "Building your plan"];

/** Quiet progress overlay while the model works: one sweep line and a status. No marks on the face. */
export function ScanOverlay() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="scanline" />
      <p className="absolute bottom-3 left-3 rounded-md bg-bg/85 px-2 py-1 text-[13px] text-text">{STEPS[i]}…</p>
    </div>
  );
}
