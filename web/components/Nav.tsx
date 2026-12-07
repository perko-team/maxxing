"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { latestScan } from "@/lib/store";

/** Once there is a first measurement the app is the plan: logo and nav go to the plan and the profile. */
export function Nav() {
  const [has, setHas] = useState(false);
  const path = usePathname();
  useEffect(() => setHas(!!latestScan()), [path]);
  const link = "text-muted transition-colors duration-150 hover:text-text";
  return (
    <>
      <Link href={has ? "/routine" : "/"} className="font-display text-xl">Glow Lab</Link>
      {has && (
        <nav aria-label="Main" className="flex gap-3 text-sm">
          <Link href="/routine" className={link} aria-current={path === "/routine" ? "page" : undefined}>Plan</Link>
          <Link href="/coach" className={link} aria-current={path === "/coach" ? "page" : undefined}>Coach</Link>
          <Link href="/progress" className={link} aria-current={path === "/progress" ? "page" : undefined}>Progress</Link>
          <Link href="/profile" className={link} aria-current={path === "/profile" ? "page" : undefined}>Profile</Link>
        </nav>
      )}
    </>
  );
}
