import type { ButtonHTMLAttributes, ReactNode } from "react";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 text-base font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const variants = {
  primary: "bg-accent text-on-accent shadow-[0_0_24px_rgba(34,211,238,.35)] hover:opacity-90",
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

export function Disclaimer() {
  return (
    <p className="mono rounded-md border border-border bg-surface p-3 text-xs text-muted">
      These scores are an AI estimate, not an objective measure of you. Use them as a starting point for small habits.
    </p>
  );
}

export function EmptyState({ title, action }: { title: string; action: ReactNode }) {
  return (
    <div className="mt-10 rounded-lg border border-border bg-surface p-6 text-center">
      <p className="mb-4 text-base">{title}</p>
      {action}
    </div>
  );
}
