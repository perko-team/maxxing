# Recon map: Maxxing: LooksMaxxing Glow Up (iOS -> web app)

Scope: core only - face scan, attractiveness score, facial analysis, glow-up routine with daily tasks
For: learning and experimenting (no commercial intent)
Date: 2026-12-04

Note: built from the public App Store listing only. No screenshots, help docs or user account were inspected, so screens, flows and data model are INFERRED. Confidence is marked.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | App Store listing (IL) | https://apps.apple.com/il/app/maxxing-looksmaxxing-glow-up/id6502996574?l=he | description, version history, IAP prices, privacy labels, 38 ratings, 4.2 |
| 2 | Marketing site | https://maxxing.app | not yet read |
| 3 | Privacy policy | maxxing.coach | not yet read - shows what data is processed |
| 4 | Screenshots in the listing | same as 1 | to be viewed by the user, saved to replica/screens/ |

## Core loop

The user takes selfies, gets an AI attractiveness score and facial analysis (strongest and weakest features, symmetry, skin), then follows a personalised glow-up routine with daily to-dos. Monetised by subscription plus per-report purchases.

## Screens (inferred)

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Welcome / onboarding | / first launch | pitch, collect goals | carousel, CTA | - |
| S02 | Goals and priorities quiz | after S01 | collect goals (jawline, skin, hair, style) | multi-select chips, progress bar | - |
| S03 | Selfie capture | after S02 | front and side photos | camera, guide overlay, upload | permission denied, bad photo |
| S04 | Analysis loading | after S03 | wait for AI | progress animation | loading, error |
| S05 | Paywall | before results | convert | plan cards, restore purchase | - |
| S06 | Score summary | /results | overall score, perceived age | score dial, cards | - |
| S07 | Detailed analysis | /results/analysis | strongest and weakest features, symmetry, skin | feature list, bars | - |
| S08 | Glow-up routine | /routine | step-by-step plan | step list, categories | empty, filled |
| S09 | Daily to-dos | /today | daily tasks | checklist, streak | empty, done |
| S10 | Advice (jaw, skin, hair, style) | /advice | tips and product suggestions | article cards | - |
| S11 | Settings / subscription | /settings | account, plan, restore | list, toggles | - |
| S12 | Ask Maxxing AI (Q&A) | /chat | questions about results | chat UI | empty, loading |
| P01-P05 | Phase 2 (out of the core) | - | haircut preview, clothing try-on, 10/10 look, ethnicity report, personality report | - | - |

## Flows

```
F01 New user gets a first score
    S01 -> S02 -> S03 -> S04 -> S05 -> S06 -> S07
    happy path clicks: ~8 (excluding quiz taps)
    edge: no camera permission, blurry or no face detected, face not frontal, minor uploads, paywall declined, network drop during analysis

F02 User follows the routine
    S08 -> S09 (tick tasks) -> streak updates
    edge: missed days, routine regenerated after a re-scan

F03 User re-scans to track progress
    S03 -> S04 -> S06 (compare with previous)
    edge: different lighting, rate limit
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Button | primary, secondary, ghost | default, disabled, loading | all |
| Plan card | weekly, yearly, one-off report | selected, best-value | S05 |
| Score dial | overall, per feature | loading, filled | S06, S07 |
| Camera with face guide | front, side | permission denied, error | S03 |
| Checklist item | task | todo, done | S09 |
| Chat bubble | user, AI | sending, streaming | S12 |

## Inferred data model

```
User         id, email/device_id, created_at, plan, goals[]
             evidence: S02, S11, IAP list    confidence: medium
Scan         id, user_id, photos[], created_at, status
             evidence: S03, S04              confidence: medium
Analysis     id, scan_id, overall_score, perceived_age, symmetry, skin_health,
             strengths[], weaknesses[], raw_json
             evidence: store description     confidence: medium
Routine      id, user_id, analysis_id, steps[] (category, text, frequency)
             evidence: v2.0.0 notes          confidence: medium
DailyTask    id, routine_id, date, text, done
             evidence: v2.0.0 daily to-dos   confidence: medium
ChatMessage  id, user_id, role, text, created_at
             evidence: v3.0.0 Q&A            confidence: guess
Purchase     id, user_id, product, status
             evidence: IAP list              confidence: high
```

Relationships: User 1-n Scan, Scan 1-1 Analysis, Analysis 1-1 Routine, Routine 1-n DailyTask, User 1-n ChatMessage.

## Feature matrix

See features.csv.

## Out of scope (cannot or should not be cloned)

- The original's trained models, scoring calibration and training data. A clone needs its own vision-model prompt.
- Partner DNA test, product affiliate deals.
- Original logo, copy, illustrations, screenshots.
- Real purchases/subscriptions (learning project: use a stub or Stripe test mode).

## Risks to note (not blockers for learning)

- Face photos and the attractiveness score are sensitive data (biometric-like, body-image, minors). Portfolio project, open to all ages: store minimally, delete on request, add a short disclaimer that scores are not objective.
- Store reviews mention billing and refund complaints: a gap to design for.

## Size

Screens 12 (core), flows 3, entities 7. Hard parts: face-quality checks on upload, a vision model that returns a stable structured score, privacy and deletion of photos. Size: M (a few weeks), S for a thin slice (selfie -> score -> routine).
