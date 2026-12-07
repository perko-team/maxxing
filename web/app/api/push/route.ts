import { NextResponse } from "next/server";

// Stores only what is needed to send a reminder: the push address, its keys, a local time and a time zone.
// No photos, no quiz answers, no scores. Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server.
export const runtime = "nodejs";

const ALLOWED_HOSTS = [/\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url: url.replace(/\/$/, ""), key } : null;
}

function validEndpoint(e: unknown): e is string {
  if (typeof e !== "string" || e.length > 600) return false;
  try {
    const u = new URL(e);
    return u.protocol === "https:" && ALLOWED_HOSTS.some((re) => re.test(u.hostname));
  } catch {
    return false;
  }
}

const validTz = (tz: unknown): tz is string => {
  if (typeof tz !== "string" || tz.length > 64) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
};

export async function POST(req: Request) {
  const cfg = config();
  if (!cfg) return NextResponse.json({ error: "Reminders are not set up on this server." }, { status: 503 });
  let body: { subscription?: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }; time?: unknown; tz?: unknown; planName?: unknown; lang?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const sub = body.subscription;
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  if (!validEndpoint(sub?.endpoint) || typeof p256dh !== "string" || typeof auth !== "string" || p256dh.length > 200 || auth.length > 100) {
    return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
  }
  if (typeof body.time !== "string" || !TIME.test(body.time) || !validTz(body.tz)) {
    return NextResponse.json({ error: "Invalid time" }, { status: 400 });
  }
  const row = {
    endpoint: sub!.endpoint,
    p256dh,
    auth,
    remind_at: body.time,
    tz: body.tz,
    plan_name: typeof body.planName === "string" ? body.planName.slice(0, 28) : null,
    last_sent_on: null as string | null,
    lang: body.lang === "he" ? "he" : "en",
  };
  const save = async (payload: Record<string, unknown>) => {
    try {
      return await fetch(`${cfg.url}/rest/v1/push_subscriptions?on_conflict=endpoint`, {
        method: "POST",
        headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });
    } catch { return undefined; }
  };
  let res = await save(row);
  if (res && !res.ok) {
    // Older databases do not have the lang column yet: save without it so reminders keep working.
    const { lang: _lang, ...rest } = row;
    void _lang;
    res = await save(rest);
  }
  if (!res?.ok) {
    console.error("push save failed:", res?.status ?? "unreachable");
    return NextResponse.json({ error: "Could not save the reminder." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const cfg = config();
  if (!cfg) return NextResponse.json({ ok: true });
  let body: { endpoint?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  if (!validEndpoint(body.endpoint)) return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
  try {
    await fetch(`${cfg.url}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(body.endpoint)}`, {
      method: "DELETE",
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` },
      signal: AbortSignal.timeout(10_000),
    });
  } catch { /* the browser side is already unsubscribed */ }
  return NextResponse.json({ ok: true });
}
