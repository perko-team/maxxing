import { NextResponse } from "next/server";
import { analyseImage } from "@/lib/ai";

export const maxDuration = 120;
const MAX_BYTES = 4_000_000;

// Stateless on purpose: the photo is sent to the model and never stored or logged.
export async function POST(req: Request) {
  let body: { image?: string; answers?: Record<string, string | string[]>; planName?: string; lang?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const image = body.image;
  if (typeof image !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) {
    return NextResponse.json({ error: "Send a JPEG, PNG or WebP image" }, { status: 400 });
  }
  if (image.length > MAX_BYTES * 1.4) {
    return NextResponse.json({ error: "Image is too large" }, { status: 413 });
  }
  try {
    const seed = image.length ^ image.charCodeAt(image.length >> 1);
    const planName = typeof body.planName === "string" ? body.planName.slice(0, 40) : undefined;
    const analysis = await analyseImage(image, Math.abs(seed), body.answers, planName, body.lang === "he" ? "he" : "en");
    return NextResponse.json({ analysis });
  } catch (e) {
    const reason = e instanceof Error ? e.message : "unknown";
    console.error("analyze failed:", reason);
    return NextResponse.json({ error: `Analysis failed: ${reason}` }, { status: 502 });
  }
}
