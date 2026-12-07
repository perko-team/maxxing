import type { Progress } from "./progress";

const W = 1080, H = 1920;
const BG = "#0f0f0f", SURFACE = "#1a1a1a", BORDER = "#2e2e2e", ACCENT = "#dafa9c", MUTED = "#b4b4b4";

function family(v: string, fallback: string) {
  const f = getComputedStyle(document.body).getPropertyValue(v).trim();
  return f || fallback;
}

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function cover(c: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, x: number, y: number, s: number, r: number) {
  c.save();
  rr(c, x, y, s, s, r);
  c.clip();
  const k = Math.max(s / img.width, s / img.height);
  const w = img.width * k, h = img.height * k;
  c.drawImage(img, x + (s - w) / 2, y + (s - h) / 2, w, h);
  c.restore();
}

/** Draws the 1080x1920 story card. Photos are optional and only ever live in this canvas. */
export async function drawShareCard(canvas: HTMLCanvasElement, p: Progress, planName: string, t: (text: string, params?: Record<string, string | number>) => string, rtl: boolean, before?: ImageBitmap, after?: ImageBitmap) {
  const display = family("--font-display-face", "serif");
  const body = family("--font-body-face", "serif");
  try { await Promise.all([document.fonts.load(`80px ${display}`), document.fonts.load(`40px ${body}`)]); } catch { /* use fallback fonts */ }
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  c.fillStyle = BG;
  c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic";
  c.direction = rtl ? "rtl" : "ltr";
  const startAlign: CanvasTextAlign = rtl ? "right" : "left";
  const endAlign: CanvasTextAlign = rtl ? "left" : "right";
  const xs = rtl ? W - 80 : 80;
  const xe = rtl ? 80 : W - 80;
  const rx = rtl ? 90 : W - 90;
  const lx = rtl ? W - 90 : 90;

  // header
  c.fillStyle = ACCENT;
  c.font = `56px ${display}`;
  c.textAlign = startAlign;
  c.fillText("Glow Lab", xs, 130);
  c.fillStyle = MUTED;
  c.font = `34px ${body}`;
  c.textAlign = endAlign;
  c.fillText(planName.slice(0, 28), xe, 128);

  c.textAlign = "center";
  c.fillStyle = MUTED;
  c.font = `38px ${body}`;
  c.fillText(p.compared ? t("Day {n}", { n: p.day }) : t("Day 1, my starting point"), W / 2, 230);

  let y = 290;
  if (before && after) {
    const s = 440;
    cover(c, before, 80 + 10, y, s, 36);
    cover(c, after, W - 80 - s - 10, y, s, 36);
    c.fillStyle = BG; c.globalAlpha = 0.65;
    rr(c, 90 + 20, y + s - 70, 130, 50, 25); c.fill();
    rr(c, W - 90 - s + 20, y + s - 70, 130, 50, 25); c.fill();
    c.globalAlpha = 1;
    c.fillStyle = "#fff"; c.font = `28px ${body}`; c.textAlign = "center";
    c.fillText(t("Before"), 90 + 20 + 65, y + s - 36);
    c.fillText(t("After"), W - 90 - s + 20 + 65, y + s - 36);
    y += s + 60;
  } else {
    y += 170;
  }

  // score
  c.textAlign = "center";
  c.fillStyle = "#fff";
  c.font = `${before && after ? 150 : 210}px ${display}`;
  const big = p.compared ? `${p.scoreFrom} → ${p.scoreTo}` : `${p.scoreTo}`;
  y += before && after ? 150 : 210;
  c.fillText(big, W / 2, y);
  const delta = p.scoreTo - p.scoreFrom;
  c.fillStyle = ACCENT;
  c.font = `54px ${display}`;
  y += 120;
  if (p.compared) c.fillText(delta > 0 ? t("+{n} points", { n: delta }) : delta === 0 ? t("holding steady") : t("{n} points", { n: delta }), W / 2, y);
  else if (p.potential) c.fillText(t("potential {n}", { n: p.potential }), W / 2, y);
  c.fillStyle = MUTED;
  c.font = `34px ${body}`;
  y += 56;
  c.fillText(p.daysActive === 1 ? t("1 day on the plan") : t("{n} days on the plan", { n: p.daysActive }), W / 2, y);

  // metric bars
  y += 110;
  const list = (p.compared ? p.changes.filter((m) => m.delta > 0) : p.changes).slice(0, 4);
  const rows = list.length ? list : p.changes.slice(0, 3);
  for (const m of rows) {
    c.textAlign = startAlign;
    c.fillStyle = "#fff";
    c.font = `38px ${body}`;
    c.fillText(t(m.label), lx, y);
    c.textAlign = endAlign;
    c.fillStyle = m.delta > 0 ? ACCENT : MUTED;
    c.fillText(p.compared ? (m.delta > 0 ? `+${m.delta}` : `${m.delta}`) : `${m.to}`, rx, y);
    c.fillStyle = BORDER;
    rr(c, 90, y + 22, W - 180, 18, 9); c.fill();
    c.fillStyle = ACCENT;
    const bw = Math.max(18, ((W - 180) * m.to) / 100);
    rr(c, rtl ? W - 90 - bw : 90, y + 22, bw, 18, 9); c.fill();
    y += 135;
  }

  // footer
  c.textAlign = "center";
  c.fillStyle = SURFACE;
  rr(c, 80, H - 230, W - 160, 120, 60); c.fill();
  c.fillStyle = ACCENT;
  c.font = `38px ${body}`;
  c.fillText(location.host, W / 2, H - 160);
  c.fillStyle = MUTED;
  c.font = `26px ${body}`;
  c.fillText(t("AI estimates. Not a medical or objective measure."), W / 2, H - 70);
}

export function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((res) => canvas.toBlob(res, "image/png"));
}
