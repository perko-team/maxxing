// Supabase Edge Function, run every 15 minutes by pg_cron. Sends the daily reminder to subscriptions that are due.
// Secrets needed: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (your site URL), CRON_SECRET.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { isDue, localParts } from "./due.ts";

Deno.serve(async (req) => {
  const secret = Deno.env.get("CRON_SECRET");
  if (!secret || req.headers.get("Authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });

  webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // The lang column comes from migration 002. Fall back to the old columns if it is not there yet.
  let { data, error } = await db.from("push_subscriptions").select("endpoint,p256dh,auth,remind_at,tz,plan_name,last_sent_on,lang");
  if (error) ({ data, error } = await db.from("push_subscriptions").select("endpoint,p256dh,auth,remind_at,tz,plan_name,last_sent_on"));
  if (error) return new Response(error.message, { status: 500 });

  const now = new Date();
  const due = (data ?? []).filter((r) => isDue(now, r.remind_at, r.tz, r.last_sent_on));
  let sent = 0, removed = 0, failed = 0;

  await Promise.all(due.map(async (r) => {
    const payload = JSON.stringify({ title: r.plan_name || "Glow Lab", body: r.lang === "he" ? "המשימות שלך להיום מוכנות." : "Your steps for today are ready.", url: "/routine" });
    try {
      await webpush.sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, payload, { TTL: 3600 });
      await db.from("push_subscriptions").update({ last_sent_on: localParts(now, r.tz).date }).eq("endpoint", r.endpoint);
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { // the person turned notifications off or removed the app
        await db.from("push_subscriptions").delete().eq("endpoint", r.endpoint);
        removed++;
      } else failed++;
    }
  }));

  return Response.json({ checked: data?.length ?? 0, due: due.length, sent, removed, failed });
});
