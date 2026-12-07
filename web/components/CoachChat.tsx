"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { latestScan } from "@/lib/store";
import { buildCoachContext } from "@/lib/coachContext";
import { applyAction } from "@/lib/coachActions";
import { describeAction } from "@/lib/coachActions";
import type { Action } from "@/lib/actions";
import type { ChatMsg } from "@/lib/coach";
import { useI18n } from "@/lib/i18n";

const KEY = "gl.coach";
type Msg = ChatMsg & { actions?: Action[]; result?: Record<number, string> };
const IDEAS = ["What should I change first?", "Why is my skin dull?", "Explain my weakest score", "Make my routine shorter"];

function load(): Msg[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Msg[]) : [];
  } catch {
    return [];
  }
}

export function CoachChat({ onClose }: { onClose?: () => void }) {
  const router = useRouter();
  const { t, lang } = useI18n();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!latestScan()) { router.replace("/"); return; }
    setMsgs(load());
    setReady(true);
  }, [router]);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ }
    end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [msgs, busy, ready]);

  async function send(q: string) {
    const content = q.trim();
    if (!content || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    setMsgs(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, content: m.content })), context: await buildCoachContext() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error(data.error || t("No answer"));
      setMsgs([...next, { role: "assistant", content: String(data.reply), actions: Array.isArray(data.actions) && data.actions.length ? data.actions : undefined }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Something went wrong"));
    } finally {
      setBusy(false);
    }
  }

  async function apply(mi: number, ai: number) {
    const m = msgs[mi];
    const a = m?.actions?.[ai];
    if (!a || m.result?.[ai]) return;
    let outcome = "ok";
    try {
      await applyAction(a, lang);
      window.dispatchEvent(new Event("gl:plan-changed"));
    } catch (e) {
      outcome = e instanceof Error ? t(e.message) : t("Something went wrong");
    }
    setMsgs((cur) => cur.map((x, k) => (k === mi ? { ...x, result: { ...x.result, [ai]: outcome } } : x)));
  }

  if (!ready) return null;
  return (
    <div className={`mx-auto flex w-full max-w-md flex-col px-4 ${onClose ? "min-h-0 flex-1" : "screen-fit"}`}>
      <div className="flex items-center justify-between py-1">
        <h2 className="font-display text-[26px] leading-8">{t("Coach")}</h2>
        <div className="flex items-center">
          {msgs.length > 0 && (
            <button type="button" onClick={() => { setMsgs([]); setError(""); }} className="min-h-11 px-2 text-sm text-faint transition-colors hover:text-text">{t("Clear chat")}</button>
          )}
          {onClose && <button type="button" onClick={onClose} aria-label={t("Close coach")} className="flex min-h-11 min-w-11 items-center justify-center text-xl text-muted transition-colors hover:text-text">×</button>}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pb-3" aria-live="polite">
        {msgs.length === 0 && (
          <div className="reveal pt-2">
            <p className="text-[15px] leading-6 text-muted">{t("Ask anything about your skin, hair or routine. I know your scan and your plan.")}</p>
            <div className="mt-4 flex flex-col gap-2">
              {IDEAS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="flex min-h-11 items-center rounded-md bg-surface px-4 text-start text-[15px] transition-colors hover:bg-raised">{t(s)}</button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, k) => (
          <div key={k} className={m.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-1.5"}>
            <p dir="auto" className={`max-w-[85%] whitespace-pre-wrap px-3.5 py-2.5 text-[15px] leading-6 ${m.role === "user" ? "rounded-2xl rounded-ee-md bg-accent text-on-accent" : "rounded-2xl rounded-es-md bg-surface"}`}>{m.content}</p>
            {m.actions?.map((a, ai) => {
              const r = m.result?.[ai];
              return (
                <div key={ai} className={`flex w-full max-w-[85%] items-center gap-3 rounded-2xl border px-3.5 py-2.5 ${r === "ok" ? "border-accent/40" : "border-border"} bg-bg`}>
                  <p dir="auto" className="min-w-0 flex-1 text-[13px] leading-5 text-muted">{describeAction(a, t)}{r && r !== "ok" ? <span className="block text-danger">{r}</span> : null}</p>
                  {r === "ok" ? (
                    <span className="shrink-0 text-sm font-medium text-accent" role="status">✓ {t("Done")}</span>
                  ) : (
                    <Button variant="secondary" className="min-h-9 shrink-0 rounded-full px-4 text-sm" onClick={() => void apply(k, ai)}>{t("Apply")}</Button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {busy && <p className="px-1 text-sm text-faint">{t("Thinking…")}</p>}
        {error && (
          <p role="alert" className="rounded-md bg-surface p-3 text-sm text-danger">{error}</p>
        )}
        <div ref={end} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-2">
        <input
          dir="auto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder={t("Ask your coach")}
          aria-label={t("Message")}
          className="min-h-11 min-w-0 flex-1 rounded-md border border-border-input bg-surface px-3 text-[16px] outline-none focus:border-accent"
        />
        <Button type="submit" disabled={busy || !text.trim()}>{t("Send")}</Button>
      </form>
    </div>
  );
}
