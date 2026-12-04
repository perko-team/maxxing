// Usage: npm run check-key   (reads NVIDIA_API_KEY from .env.local or the environment)
import fs from "node:fs";

try {
  for (const line of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}

const key = process.env.NVIDIA_API_KEY;
if (!key) { console.error("NVIDIA_API_KEY is not set. Put it in web/.env.local"); process.exit(1); }

// 1x1 white PNG, enough to test that a model accepts images
const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const models = (process.env.NVIDIA_MODEL || "meta/llama-3.2-11b-vision-instruct,google/gemma-3-12b-it,nvidia/nemotron-3.5-super-vl-120b-a12b").split(",").map((s) => s.trim());

let ok = 0;
for (const model of models) {
  const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 20, messages: [{ role: "user", content: [{ type: "text", text: "Reply with the word ok" }, { type: "image_url", image_url: { url: png } }] }] }),
  });
  if (res.ok) { ok++; console.log(`OK    ${model}`); }
  else console.log(`FAIL  ${model}  (${res.status}) ${(await res.text()).slice(0, 120)}`);
}
console.log(ok ? `\n${ok} model(s) work. You are ready: npm run dev` : "\nNo model worked. Pick another vision model at build.nvidia.com and set NVIDIA_MODEL.");
process.exit(ok ? 0 : 1);
