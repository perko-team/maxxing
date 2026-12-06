# Architecture: Maxxing web clone (portfolio project)

Scope from recon: selfie -> score + analysis -> routine -> daily tasks. Web app, all ages, no real payments.

## Stack

| layer | choice | why |
| --- | --- | --- |
| web app | Next.js (App Router) + TypeScript | one codebase for UI and API routes |
| styling | Tailwind | fast, tokens from replica-design |
| database | Postgres on Supabase | managed, RLS, free tier |
| auth | Supabase Auth (email + magic link) | no extra service |
| files | Supabase Storage (private bucket) | selfies never public, signed URLs, auto-expiry |
| AI | Claude API with image input, structured JSON output | one call returns score, features, routine |
| jobs | none for MVP (analysis runs in a route handler, polled by status) | keep it simple |
| payments | none; paywall is a stub flag | learning project |
| hosting | Vercel | zero-config |

One database, no microservices.

## Schema

See `schema.sql`. 6 tables: profiles, scans, analyses, routines, daily_tasks, chat_messages. Access control: Postgres row level security, every table has `user_id` and a policy `user_id = auth.uid()`. Storage bucket has the same rule by path prefix `{user_id}/`.

## API (route handlers)

| method path | what it does | who | input | output | flow |
| --- | --- | --- | --- | --- | --- |
| POST /api/scans | create scan, return signed upload URLs | user | goals[] | scan id, upload urls | F01 |
| POST /api/scans/:id/analyze | check photo, call AI, save analysis + routine | owner | - | status | F01 |
| GET /api/scans/:id | scan status + analysis | owner | - | scan, analysis | F01 |
| GET /api/scans | history for compare | user | - | list | F03 |
| GET /api/routine | current routine | user | - | routine, steps | F02 |
| GET /api/tasks?date= | tasks for a day | user | date | tasks | F02 |
| PATCH /api/tasks/:id | tick or untick | owner | done | task | F02 |
| POST /api/chat | ask about results (phase 2) | user | text | AI reply | - |
| DELETE /api/me | delete account, scans, photos | user | - | 204 | safety |

Routes: 9. No webhooks in. Background cleanup: Vercel Cron daily, deletes photos older than 30 days (data minimisation).

## Parts that bite

- Photo quality: reject blurry, no face, multiple faces. Do a cheap client check (face-api / MediaPipe) plus the AI returning `usable: false`.
- AI output stability: force JSON schema, scores as integers 1-100, temperature low, store raw_json. Same photo can still vary; show it as an estimate.
- Privacy: private bucket, signed URLs, delete on request, photos expire, no photos in logs, no third-party analytics on result pages. Disclaimer that scores are not objective.
- Cost and abuse: rate limit scans per user per day, cap image size (5 MB), resize client-side.
- Time zones: daily_tasks `date` is the user's local date, store user timezone in profiles.
- Idempotency: analyze route returns the existing analysis if one exists for the scan.
- Long request: AI call can take 10-30 s; set route maxDuration, client polls GET /api/scans/:id.
- Minors: photos of minors are sensitive; keep consent text and deletion simple.

## Build order

1. Vertical slice (ugly): sign up -> upload one selfie (S03) -> analyze (S04) -> score page (S06). Tables: profiles, scans, analyses. Routes: POST scans, analyze, GET scan.
2. Must-haves: quality check, detailed analysis (S07), routine (S08), daily tasks (S09), account + delete. Tables: routines, daily_tasks. Routes: routine, tasks, PATCH task, DELETE me.
3. Should-haves: goals quiz (S02), advice (S10), re-scan compare, perceived age, symmetry and skin detail.
4. Could-haves: chat (S12), streaks, stub paywall (S05), haircut preview (needs an image-generation API).
5. Fixes from replica-entrepreneur.
