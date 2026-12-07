import { NextResponse } from "next/server";
import { askCoach, type ChatMsg } from "@/lib/coach";

export const maxDuration = 60;

// Stateless: the chat lives in the browser, only the last few messages and a short summary are sent each time.
export async function POST(req: Request) {
  let body: { messages?: unknown; context?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const raw = Array.isArray(body.messages) ? body.messages : [];
  const messages: ChatMsg[] = raw
    .filter((m): m is ChatMsg => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim().length > 0)
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Send a message" }, { status: 400 });
  }
  const context = typeof body.context === "string" ? body.context.slice(0, 5000) : "";
  try {
    const { reply, actions } = await askCoach(messages, context);
    return NextResponse.json({ reply, actions });
  } catch (e) {
    const reason = e instanceof Error ? e.message : "unknown";
    console.error("coach failed:", reason);
    return NextResponse.json({ error: `Coach unavailable: ${reason}` }, { status: 502 });
  }
}
