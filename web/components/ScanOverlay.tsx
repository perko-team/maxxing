"use client";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

const STEPS = ["Reading your photo", "Looking at skin and hair", "Comparing with your answers", "Estimating your potential", "Building your plan"];

/** Quiet progress overlay while the model works: one sweep line and a status. No marks on the face. */
export function ScanOverlay() {
  const t = useT();
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 2200);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="scanline" />
      <p className="absolute bottom-3 start-3 rounded-md bg-bg/85 px-2 py-1 text-[13px] text-text">{t(STEPS[i])}…</p>
    </div>
  );
}
