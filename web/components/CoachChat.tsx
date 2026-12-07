"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { latestScan } from "@/lib/store";
import { buildCoachContext } from "@/lib/coachContext";
import type { ChatMsg } from "@/lib/coach";
import { useT } from "@/lib/i18n";

const KEY = "gl.coach";
const IDEAS = ["What should I change first?", "Why is my skin dull?", "Explain my weakest score", "Make my routine shorter"];

function load(): ChatMsg[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ChatMsg[]) : [];
  } catch {
    return [];
  }
}

export function CoachChat({ onClose }: { onClose?: () => void }) {
  const router = useRouter();
  const t = useT();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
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
    const next: ChatMsg[] = [...msgs, { role: "user", content }];
    setMsgs(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, context: buildCoachContext() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error(data.error || t("No answer"));
      setMsgs([...next, { role: "assistant", content: String(data.reply) }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Something went wrong"));
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;
  return (
    <div className={`mx-auto flex w-full max-w-md flex-col px-4 ${onClose ? "h-full" : "screen-fit"}`}>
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
          <div key={k} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <p dir="auto" className={`max-w-[88%] whitespace-pre-wrap rounded-md px-3 py-2 text-[15px] leading-6 ${m.role === "user" ? "bg-accent text-on-accent" : "bg-surface"}`}>{m.content}</p>
          </div>
        ))}
        {busy && <p className="px-1 text-sm text-faint">{t("Thinking…")}</p>}
        {error && (
          <p role="alert" className="rounded-md bg-surface p-3 text-sm text-danger">{error}</p>
        )}
        <div ref={end} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 pb-3 pt-1">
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
