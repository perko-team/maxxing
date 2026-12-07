"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { latestScan } from "@/lib/store";

/** Header: just the logo. Once there is a first measurement it leads to the plan. */
export function Nav() {
  const [has, setHas] = useState(false);
  const path = usePathname();
  useEffect(() => setHas(!!latestScan()), [path]);
  return <Link href={has ? "/routine" : "/"} className="font-display text-xl">Glow Lab</Link>;
}
