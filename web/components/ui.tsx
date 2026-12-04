import type { ButtonHTMLAttributes, ReactNode } from "react";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 text-base font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const variants = {
  primary: "bg-accent text-on-accent hover:opacity-90",
  secondary: "bg-surface border border-border text-text hover:bg-border",
  ghost: "text-accent hover:bg-surface",
  danger: "bg-danger text-on-accent hover:opacity-90",
};

export function Button({
  variant = "primary",
  loading,
  children,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants; loading?: boolean }) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} aria-busy={loading || undefined} {...rest}>
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  children,
}: {
  href: string;
  variant?: keyof typeof variants;
  children: ReactNode;
}) {
  return (
    <a href={href} className={`${base} ${variants[variant]}`}>
      {children}
    </a>
  );
}

export function ScoreDial({ value, label, size = 128 }: { value: number; label: string; size?: number }) {
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-block" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value} out of 100`}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-border)" strokeWidth="8" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold">{value}</span>
        <span className="text-xs text-muted">{label}</span>
      </div>
    </div>
  );
}

export function FeatureBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted">{value}/100</span>
      </div>
      <div className="mt-1 h-2 rounded-pill bg-border" style={{ borderRadius: 999 }} aria-hidden="true">
        <div className="h-2 bg-accent" style={{ width: `${value}%`, borderRadius: 999 }} />
      </div>
    </div>
  );
}

export function Disclaimer() {
  return (
    <p className="rounded-md bg-surface p-3 text-sm text-muted">
      These scores are an AI estimate, not an objective measure of you. Use them as a starting point for small habits.
    </p>
  );
}

export function EmptyState({ title, action }: { title: string; action: ReactNode }) {
  return (
    <div className="mt-10 rounded-lg border border-border p-6 text-center">
      <p className="mb-4 text-base">{title}</p>
      {action}
    </div>
  );
}
