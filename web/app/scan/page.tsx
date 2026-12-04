"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { saveScan } from "@/lib/store";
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
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onFile(file?: File) {
    if (!file) return;
    setMessage("");
    try {
      setPreview(await toJpegDataUrl(file));
    } catch {
      setState("error");
      setMessage("We could not read that file. Try a JPEG or PNG photo.");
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
        body: JSON.stringify({ image: preview }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      if (!data.analysis.usable) {
        setState("error");
        setMessage(data.analysis.reason || "We need one clear, well-lit face. Try another photo.");
        return;
      }
      const scan = saveScan(data.analysis);
      router.push(`/results/${scan.id}`);
    } catch (e) {
      setState("error");
      setMessage(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  return (
    <div className="pt-6">
      <h1 className="text-xl font-semibold">Add a selfie</h1>
      <p className="mt-2 text-sm text-muted">
        Face the light, look straight at the camera, one person only. The photo is not stored.
      </p>

      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        id="photo"
        onChange={(e) => onFile(e.target.files?.[0])}
      />

      <div className="relative mt-4 flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg border border-border bg-surface shadow-card">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Your selfie preview" className="h-full w-full object-cover" />
        ) : (
          <p className="mono px-6 text-center text-xs uppercase text-muted">{"// awaiting input"}</p>
        )}
        {state === "loading" && <ScanOverlay />}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <Button variant="secondary" onClick={() => input.current?.click()} disabled={state === "loading"}>
          {preview ? "Choose a different photo" : "Take or upload a photo"}
        </Button>
        <Button onClick={analyse} disabled={!preview || state === "loading"} loading={state === "loading"}>
          {state === "loading" ? "Analysing…" : "Analyse"}
        </Button>
      </div>

      <div role="status" aria-live="polite" className="mt-4 text-sm">
        {state === "loading" && <p className="text-muted">This can take up to 30 seconds.</p>}
        {state === "error" && <p className="text-danger" role="alert">{message}</p>}
      </div>
    </div>
  );
}
