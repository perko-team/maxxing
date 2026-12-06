# Components (own specs, Tailwind + shadcn/Radix base)

Common to all: real semantic elements, visible focus (2px accent ring, 2px offset), min touch target 44px, respects prefers-reduced-motion.

Button
  variants  primary (bg-accent text-on-accent), secondary (bg-surface border), ghost, danger
  sizes     sm 32px, md 40px, lg 48px
  states    default, hover, active, focus-visible, disabled, loading (keeps label for screen readers, aria-busy)
  used on   S01, S02, S03, S05, S09

Plan card
  variants  weekly, yearly, one-off report
  states    default, selected (accent border + check), best-value badge
  a11y      radio group semantics
  used on   S05 (stub, no real payment)

Score dial
  variants  large (overall), small (per feature)
  states    loading skeleton, filled, unavailable
  a11y      role="img" with aria-label "Score 72 out of 100"; number shown as text, never colour alone
  used on   S06, S07

Camera capture
  variants  front, side; upload fallback
  states    idle, permission denied (explains + upload button), capturing, preview/retake, quality error ("too dark", "no face", "multiple faces")
  a11y      upload fallback always available, live-region for errors
  used on   S03

Checklist item
  variants  task with category tag
  states    todo, done (strikethrough + check icon), saving
  a11y      real checkbox, label linked
  used on   S09, S08

Progress bar / stepper
  states    current, done; aria-valuenow
  used on   S02, S03, S04

Feature bar
  variants  strength (success), weakness (warning)
  a11y      value as text next to bar
  used on   S07

Chat bubble (phase 2)
  variants  user, assistant
  states    sending, streaming, error + retry
  a11y      aria-live polite on new assistant message
  used on   S12

Toast / inline error
  variants  info, success, error
  a11y      role="status" / role="alert"

Empty state
  variants  no scans yet, no routine yet, no tasks today
  content   one sentence + one primary action (all copy written fresh)

Disclaimer note
  text      "Scores are an AI estimate, not an objective measure of you."
  used on   S06, S07
