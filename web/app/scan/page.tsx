"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { saveScan } from "@/lib/store";
import { getProfile } from "@/lib/profile";
import { useI18n } from "@/lib/i18n";
import { ScanOverlay } from "@/components/ScanOverlay";

const MAX_SIDE = 1024;

async function toJpegDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function ScanPage() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>();
  const { t, lang } = useI18n();
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onFile(file?: File) {
    if (!file) return;
    setMessage("");
    try {
      setPreview(await toJpegDataUrl(file));
    } catch {
      setState("error");
      setMessage(t("We could not read that file. Try a JPEG or PNG photo."));
    }
  }

  async function analyse() {
    if (!preview) return;
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: preview, answers: getProfile()?.answers, planName: getProfile()?.planName, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("Something went wrong"));
      if (!data.analysis.usable) {
        setState("error");
        setMessage(data.analysis.reason || t("We need one clear, well-lit face. Try another photo."));
        return;
      }
      const scan = saveScan(data.analysis);
      router.push(`/results/${scan.id}`);
    } catch (e) {
      setState("error");
      setMessage(e instanceof Error ? e.message : t("Something went wrong"));
    }
  }

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-4 pt-2">
      <h1 className="text-xl font-medium">{t("Take your selfie")}</h1>
      <p className="mt-1 text-sm text-muted">{t("Face the light, look straight ahead, one person only. The photo is not stored.")}</p>

      <input ref={input} type="file" accept="image/*" capture="user" className="sr-only" id="photo" onChange={(e) => onFile(e.target.files?.[0])} />

      <div className="relative mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-md bg-surface">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={t("Your selfie preview")} className="h-full w-full object-cover" />
        ) : (
          <p className="px-6 text-center text-sm text-faint">{t("No photo yet")}</p>
        )}
        {state === "loading" && <ScanOverlay />}
      </div>

      <div role="status" aria-live="polite" className="min-h-6 pt-2 text-sm">
        {state === "loading" && <p className="text-muted">{t("This can take up to 30 seconds.")}</p>}
        {state === "error" && <p className="text-danger" role="alert">{message}</p>}
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={() => input.current?.click()} disabled={state === "loading"}>
          {preview ? t("Change photo") : t("Take or upload")}
        </Button>
        <Button className="flex-1" onClick={analyse} disabled={!preview || state === "loading"} loading={state === "loading"}>
          {state === "loading" ? t("Analysing…") : t("Analyse")}
        </Button>
      </div>
    </div>
  );
}
