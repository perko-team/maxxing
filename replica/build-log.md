# Build log

App: `web/` (Next.js 15, Tailwind 4). Run: `cd web && npm run dev`. Optional env: `NVIDIA_API_KEY`, `NVIDIA_MODEL` (default google/gemma-3-12b-it, NVIDIA NIM OpenAI-compatible API). Without a key the app returns clearly labelled demo numbers.

Decisions: data layer is browser localStorage (fake layer, no Supabase yet); photos are resized client-side, sent to /api/analyze and never stored; scan, routine and tasks are combined into fewer pages than the recon inventory.

| ID | date | status | missing / notes |
| --- | --- | --- | --- |
| S01 welcome | 2026-12-04 | done | |
| S03 capture | 2026-12-04 | partial | file/camera input only, no live camera guide overlay, side photo not built |
| S04 loading | 2026-12-04 | done | scanning overlay (sweep line, landmark mesh, step text) on the preview |
| S06 score | 2026-12-04 | done | |
| S07 analysis | 2026-12-04 | partial | on the same page as S06 |
| S08 routine | 2026-12-04 | done | on /routine with S09 |
| S09 daily tasks | 2026-12-04 | done | weekly steps show on Sundays |
| S02, S05, S10, S11, S12 | - | not started | quiz, paywall stub, advice, settings, chat |

Not yet verified: a real model call (no NVIDIA key in this session; endpoint reachable). Model name may need changing to one your key can use.
Tested: lint, tsc, build, Playwright flow at 390px (upload -> analyse -> results -> tick task -> reload keeps state), no console errors. Screenshots in `clone-screens/`.

Design pass 2026-12-04: dark biometric-lab theme (cyan), animated radar chart, count-up score dial, animated bars, score trend line, progress ring, scan overlay. Respects prefers-reduced-motion. Tokens updated, 0 AA failures.

Unslop pass 2026-12-04 (direction: warm and calm): flat warm-graphite ramp, one coral accent, no glow, no gradients, no grid, no uppercase mono labels, serif display headline (Instrument Serif) + Instrument Sans + Geist Mono for figures only, ruler ticks as signature, smooth radar with previous scan as dashed neutral, neutral bars, loops removed (scan overlay kept, it is live). Tokens updated, 0 AA failures. Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0.

design-taste-frontend pass 2026-12-04 (started fresh at the user's request): landing page rebuilt as "the quiet instrument" (Young Serif + Source Serif 4, soot and lime). Palette redrawn (sand and moss -> soot and lime, then kept) because the user asked for a dark theme earlier. Sections: hero with live fragments, five-panel snap carousel, pinned how-it-works, reading-text FAQ, one-sentence CTA, one-line footer. App screens (scan, results, routine) restyled with the same tokens, one corner radius, no monospace. Inspector on the landing page: 0 FAIL, 5 WARN. Defended warns: no photographs or clips (software product, pictures are its own interface fragments), the carousel is intentional, one closing section sits left at tablet width. Not run: inspect --app on the app screens (needs saved scan data).

One-screen pass 2026-12-04: every screen now fits one phone screen with no vertical scroll (checked at 390x664). New /start flow: 15 one-per-screen questions (12 shape the plan and the AI prompt, 3 are commitment and motivation questions), a short 'building your plan' step, plan naming with suggestions, a ready summary, then the selfie. Results are three short panes with Next. Landing page sections removed. Plan name and answers live in localStorage and go to the model with the photo.
- Metrics: ten current-vs-potential metrics (2 panes), dial ghost arc, radar potential outline; results now 5 panes, no vertical scroll verified at 390x664.
- Onboarding quiz expanded from 15 to 37 questions (skin, sleep, diet, hair, posture, habits, motivation); all feed the model prompt; no overflow at 390x664.
- Scan overlay: removed landmark dots and lines. Plan screen: 30-day progress meter with streak, today checklist, tap a task for how and why (model-written or built-in guide).
- Products step after results (illustrated, generic product types, 'I already have this').
- Progress meter now fills per completed task across the 30 days.
- Quiz: fact cards with cited sources and personal lines from the user's own answers, slider question, hold-to-commit.
- After the first measurement the app opens on the plan. Profile page: rename plan, start new plan, delete data, measure again.
- Plan home: time-of-day greeting, status line, task meter, stats, six rewards, daily tip, celebration dialog when a day is cleared or a reward unlocks. Landing: greeting and three-point summary.
- PWA (manifest, icons, service worker) and daily reminders: /api/push stores subscriptions in Supabase, edge function send-reminders (pg_cron every 15 min). See web/DEPLOY.md. Not yet deployed or tested against a real push service.
