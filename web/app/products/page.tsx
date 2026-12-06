"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { ProductArt } from "@/components/ProductArt";
import { productsFor, type Product } from "@/lib/products";
import { getProfile } from "@/lib/profile";
import { latestScan } from "@/lib/store";

const HAVE = "gl.have";
const readHave = (): string[] => {
  try { return JSON.parse(window.localStorage.getItem(HAVE) ?? "[]"); } catch { return []; }
};

// One product per screen: picture, what it is, why you need it, how to choose.
export default function Products() {
  const router = useRouter();
  const [items, setItems] = useState<Product[] | null | undefined>(undefined);
  const [plan, setPlan] = useState<string>();
  const [budget, setBudget] = useState(false);
  const [i, setI] = useState(0);
  const [have, setHave] = useState<string[]>([]);

  useEffect(() => {
    const scan = latestScan();
    const profile = getProfile();
    setPlan(profile?.planName);
    setBudget(profile?.answers.budget === "Almost nothing");
    setItems(scan ? productsFor(scan.analysis.routine, profile?.answers ?? {}) : null);
    setHave(readHave());
  }, []);

  if (items === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label="Loading" />;
  if (items === null) return <EmptyState title="Take your first scan to see what you need." action={<LinkButton href="/scan">Start a scan</LinkButton>} />;

  const p = items[i];
  const last = i === items.length - 1;
  const owned = have.includes(p.id);
  const toggleHave = () => {
    const next = owned ? have.filter((x) => x !== p.id) : [...have, p.id];
    setHave(next);
    try { window.localStorage.setItem(HAVE, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const toBuy = items.filter((x) => !have.includes(x.id)).length;

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-4">
      <div className="flex items-center justify-between py-2 text-sm text-faint">
        <span>What you need</span>
        <span className="figure" aria-live="polite">{i + 1} of {items.length}</span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {items.map((x, k) => <div key={x.id} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-accent" : "bg-border"}`} />)}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-2.5" key={p.id}>
        <div className="reveal mx-auto h-[104px] w-[104px] shrink-0 rounded-md bg-surface p-2"><ProductArt kind={p.art} /></div>
        <div className="reveal" style={{ ["--d" as string]: "60ms" }}>
          <p className="text-xs text-faint">{p.need} · cost <span className="text-muted">{p.cost.toLowerCase()}</span></p>
          <h1 className="font-display text-[26px] leading-8">{p.name}</h1>
          <p className="mt-1 text-[15px] leading-6 text-muted">{p.what}</p>
        </div>
        <dl className="reveal flex flex-col gap-2 text-[14px] leading-5" style={{ ["--d" as string]: "120ms" }}>
          <div><dt className="text-faint">Why you need it</dt><dd>{p.why}</dd></div>
          <div><dt className="text-faint">How to choose</dt><dd>{p.choose}</dd></div>
          {budget && <div><dt className="text-faint">Budget tip</dt><dd>{p.saveTip}</dd></div>}
        </dl>
        <button
          type="button"
          role="checkbox"
          aria-checked={owned}
          onClick={toggleHave}
          className="reveal flex min-h-11 items-center gap-3 rounded-md bg-surface px-3 text-start text-[15px] transition-colors duration-150 hover:bg-raised"
        >
          <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${owned ? "border-accent bg-accent" : "border-border-input"}`}>
            {owned && <span className="mb-[2px] h-1.5 w-2.5 -rotate-45 border-b-2 border-l-2 border-on-accent" aria-hidden="true" />}
          </span>
          I already have this
        </button>
      </div>

      <p className="pb-2 text-center text-[12px] text-faint">{toBuy === 0 ? "You have everything." : `${toBuy} left to get.`} Drawings are illustrations, not brands.</p>
      <div className="flex gap-2">
        {i > 0 && <Button variant="secondary" onClick={() => setI(i - 1)}>Back</Button>}
        <Button className="flex-1" onClick={() => (last ? router.push("/routine") : setI(i + 1))}>{last ? (plan ? `Open ${plan}` : "Open my plan") : "Next"}</Button>
      </div>
    </div>
  );
}
