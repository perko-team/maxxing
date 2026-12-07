"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LinkButton } from "@/components/ui";
import { ScoreDial } from "@/components/charts";
import { getProfile } from "@/lib/profile";
import { latestScan } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

export default function Home() {
  const [name, setName] = useState<string>();
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const { t, lang, setLang } = useI18n();
  useEffect(() => {
    // After the first measurement the app always opens on the plan.
    if (latestScan()) { router.replace("/routine"); return; }
    setName(getProfile()?.planName);
    setReady(true);
  }, [router]);
  if (!ready) return <div className="screen" aria-busy="true" />;
  const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` });
  const hour = new Date().getHours();
  const hello = hour < 5 ? "Still up?" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : hour < 22 ? "Good evening" : "Good night";
  const gets = [
    ["Your plan", "A 30 day routine built from your answers, sized to your minutes."],
    ["Ten measures", "What you are now and what you could reach, from one photo."],
    ["What you need", "Real example products and exactly how to use each step."],
  ];
  return (
    <div className="screen-fit mx-auto flex w-full max-w-md flex-col px-4 pb-4 pt-4">
      <p className="reveal text-[15px] text-faint" style={d(0)}>{t(hello)}</p>
      <h1 className="reveal mt-1 font-display text-[34px] leading-[38px]" style={d(40)}>{t("One selfie. One small daily plan.")}</h1>
      <div className="reveal my-auto flex items-center gap-4 py-3" style={d(100)}>
        <ScoreDial value={72} label={t("example")} size={128} />
        <ul className="flex flex-col gap-2 text-[14px] leading-5">
          {gets.map(([h, x]) => (
            <li key={h}><span className="text-text">{t(h)}</span> <span className="text-muted">{t(x)}</span></li>
          ))}
        </ul>
      </div>
      <div className="reveal flex flex-col gap-2" style={d(160)}>
        {name ? (
          <>
            <LinkButton href="/scan">{t("Continue {name}", { name })}</LinkButton>
            <LinkButton href="/start" variant="secondary">{t("Build a new plan")}</LinkButton>
          </>
        ) : (
          <LinkButton href="/start">{t("Build my plan")}</LinkButton>
        )}
        <button type="button" onClick={() => setLang(lang === "he" ? "en" : "he")} className="min-h-11 text-sm text-muted underline-offset-2 hover:underline">{lang === "he" ? "English" : "עברית"}</button>
        <p className="text-center text-[13px] text-faint">{t("About 3 minutes. The photo is never stored. An AI estimate, not medical advice.")}</p>
      </div>
    </div>
  );
}
