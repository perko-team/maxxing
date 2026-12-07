"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { latestScan } from "@/lib/store";
import { CoachChat } from "./CoachChat";

const TABS = [
  { href: "/routine", label: "Plan", icon: <path d="M5 7l2 2 3-3M5 14l2 2 3-3M13 8h7M13 15h7" /> },
  { href: "/progress", label: "Progress", icon: <path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6" /> },
  { href: "/profile", label: "Profile", icon: <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c0-3.5 3-6 7-6s7 2.5 7 6" /> },
];
// The bar and the coach button belong to the plan area, not to the quiz, scan or results flow.
const SHOWN = ["/routine", "/progress", "/profile"];

export function AppChrome() {
  const path = usePathname();
  const [has, setHas] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => setHas(!!latestScan()), [path]);
  const show = has && SHOWN.includes(path);
  useEffect(() => {
    document.documentElement.style.setProperty("--bar", show ? "calc(60px + env(safe-area-inset-bottom))" : "0px");
    setOpen(false);
  }, [show, path]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  if (!show) return null;
  return (
    <>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 backdrop-blur" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <ul className="mx-auto grid h-[60px] max-w-md grid-cols-3">
          {TABS.map((t) => {
            const on = path === t.href;
            return (
              <li key={t.href}>
                <Link href={t.href} aria-current={on ? "page" : undefined} className={`flex h-full flex-col items-center justify-center gap-0.5 text-[12px] transition-colors duration-150 ${on ? "text-accent" : "text-muted hover:text-text"}`}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t.icon}</svg>
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open coach"
        aria-haspopup="dialog"
        className="fixed right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_6px_20px_rgba(0,0,0,0.5)] transition-transform duration-150 active:scale-95"
        style={{ bottom: "calc(var(--bar) + 14px)" }}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 01-11.5 7.2L4 20l1-4A8 8 0 1120 12z" /></svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Coach" onClick={(e) => e.stopPropagation()} className="reveal h-[82dvh] w-full max-w-md rounded-t-md border-t border-border bg-bg">
            <CoachChat onClose={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
