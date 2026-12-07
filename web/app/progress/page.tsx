"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, LinkButton } from "@/components/ui";
import { getProgress, type Progress } from "@/lib/progress";
import { getProfile } from "@/lib/profile";
import { canvasBlob, drawShareCard } from "@/lib/shareCard";
import { useI18n } from "@/lib/i18n";

async function toBitmap(file: File): Promise<ImageBitmap | undefined> {
  try { return await createImageBitmap(file); } catch { return undefined; }
}

export default function ProgressPage() {
  const router = useRouter();
  const { t, lang } = useI18n();
  const [p, setP] = useState<Progress>();
  const [open, setOpen] = useState(false);
  const [before, setBefore] = useState<ImageBitmap>();
  const [after, setAfter] = useState<ImageBitmap>();
  const [note, setNote] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const planName = getProfile()?.planName ?? t("My plan");

  useEffect(() => {
    const g = getProgress();
    if (!g) { router.replace("/"); return; }
    setP(g);
  }, [router]);

  useEffect(() => {
    if (open && p && canvas.current) drawShareCard(canvas.current, p, planName, t, lang === "he", before, after);
  }, [open, p, before, after, planName, t, lang]);

  if (!p) return null;
  const up = p.changes.filter((m) => m.delta > 0).slice(0, 5);
  const delta = p.scoreTo - p.scoreFrom;

  async function save() {
    if (!canvas.current) return;
    const blob = await canvasBlob(canvas.current);
    if (!blob) return;
    const file = new File([blob], "glow-lab-progress.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: t("My Glow Lab progress") }); return; } catch { /* cancelled, fall back to download */ }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "glow-lab-progress.png";
    a.click();
    setNote(t("Saved to your downloads."));
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-20">
      <h1 className="font-display text-[26px] leading-8">{t("Progress")}</h1>
      <p className="text-sm text-faint">{p.compared ? t("Day {day}, {n} measurements", { day: p.day, n: p.scans }) : t("Day 1, one measurement")}</p>

      <div className="reveal mt-4 rounded-md bg-surface p-4 text-center">
        <p className="text-sm text-faint">{p.compared ? t("Overall score") : t("Your starting point")}</p>
        <p className="figure mt-1 font-display text-[56px] leading-[60px]">{p.compared ? `${p.scoreFrom} → ${p.scoreTo}` : p.scoreTo}</p>
        <p className="text-accent">{p.compared ? (delta > 0 ? t("+{n} points", { n: delta }) : delta === 0 ? t("Holding steady") : t("{n} points", { n: delta })) : p.potential ? t("Potential {n}", { n: p.potential }) : ""}</p>
        <p className="mt-1 text-sm text-muted">{p.daysActive === 1 ? t("1 day with steps done") : t("{n} days with steps done", { n: p.daysActive })}</p>
      </div>

      {p.compared ? (
        <div className="mt-4">
          <h2 className="text-sm text-faint">{t("What moved most")}</h2>
          <ul className="mt-2 divide-y divide-border">
            {(up.length ? up : p.changes.slice(0, 3)).map((m) => (
              <li key={m.label} className="flex items-center justify-between py-2.5 text-[15px]">
                <span>{t(m.label)}</span>
                <span className="figure text-muted">{m.from} → {m.to} <span className={m.delta > 0 ? "text-accent" : ""}>{m.delta > 0 ? `+${m.delta}` : m.delta}</span></span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 text-[15px] leading-6 text-muted">{t("Measure again after a week or two of the plan. Then you will see what moved, and you can share the result.")}</p>
      )}

      <div className="mt-5 flex flex-col gap-2">
        <Button onClick={() => { setNote(""); setOpen(true); }}>{t("Share my progress")}</Button>
        <LinkButton href="/scan" variant="secondary">{t("Measure again")}</LinkButton>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label={t("Share card")} onClick={(e) => e.stopPropagation()} className="reveal flex max-h-[94dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-t-md border-t border-border bg-bg px-4 pb-4 pt-4">
            <canvas ref={canvas} className="mx-auto max-h-[52dvh] w-auto rounded-md border border-border" style={{ aspectRatio: "9 / 16" }} aria-label={t("Preview of your story card")} />
            <div className="grid grid-cols-2 gap-2 text-center text-sm">
              <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-border bg-raised px-2">
                {before ? t("Change before photo") : t("Add before photo")}
                <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setBefore(await toBitmap(f)); }} />
              </label>
              <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-border bg-raised px-2">
                {after ? t("Change after photo") : t("Add after photo")}
                <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setAfter(await toBitmap(f)); }} />
              </label>
            </div>
            <p className="text-center text-[12px] text-faint">{t("Photos are optional and stay on your phone. They are only drawn into this picture.")}</p>
            <Button onClick={save}>{t("Share or save picture")}</Button>
            {note && <p className="text-center text-sm text-muted" role="status">{note}</p>}
            <Button variant="ghost" onClick={() => setOpen(false)}>{t("Close")}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
