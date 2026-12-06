"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LinkButton } from "@/components/ui";
import { ScoreDial } from "@/components/charts";
import { getProfile } from "@/lib/profile";
import { latestScan } from "@/lib/store";

export default function Home() {
  const [name, setName] = useState<string>();
  const [ready, setReady] = useState(false);
  const router = useRouter();
  useEffect(() => {
    // After the first measurement the app always opens on the plan.
    if (latestScan()) { router.replace("/routine"); return; }
    setName(getProfile()?.planName);
    setReady(true);
  }, [router]);
  if (!ready) return <div className="screen" aria-busy="true" />;
  const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` });
  return (
    <div className="screen mx-auto flex w-full max-w-md flex-col px-4 pb-6 pt-6">
      <h1 className="reveal font-display text-[40px] leading-[42px]" style={d(0)}>One selfie. One small daily plan.</h1>
      <p className="reveal mt-4 text-[17px] leading-7 text-muted" style={d(60)}>
        Answer a few questions, build your own 30 day plan, then take one selfie. The photo is deleted after the scan.
      </p>
      <div className="reveal my-auto flex items-center justify-center py-6" style={d(120)}>
        <ScoreDial value={72} label="example" size={160} />
      </div>
      <div className="reveal flex flex-col gap-2" style={d(180)}>
        {name ? (
          <>
            <LinkButton href="/scan">{`Continue ${name}`}</LinkButton>
            <LinkButton href="/start" variant="secondary">Build a new plan</LinkButton>
          </>
        ) : (
          <LinkButton href="/start">Build my plan</LinkButton>
        )}
        <p className="pt-1 text-center text-[13px] text-faint">About 2 minutes. An AI estimate, not medical advice.</p>
      </div>
    </div>
  );
}
