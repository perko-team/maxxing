"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useT } from "@/lib/i18n";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 text-[15px] font-medium transition-[background-color,opacity,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const variants = {
  primary: "bg-accent text-on-accent hover:opacity-90",
  secondary: "border border-border bg-raised text-text hover:bg-border",
  ghost: "text-muted hover:text-text",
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

export function LinkButton({ href, variant = "primary", children }: { href: string; variant?: keyof typeof variants; children: ReactNode }) {
  return (
    <a href={href} className={`${base} ${variants[variant]}`}>
      {children}
    </a>
  );
}

export function Disclaimer() {
  const t = useT();
  return (
    <p className="rounded-md border border-border bg-surface p-4 text-[13px] leading-5 text-muted">
      {t("These scores are an AI estimate, not an objective measure of you. Use them as a starting point for small habits.")}
    </p>
  );
}

export function EmptyState({ title, action }: { title: string; action: ReactNode }) {
  return (
    <div className="mx-auto mt-10 max-w-md px-4">
      <div className="rounded-md bg-surface p-6 text-center">
        <p className="mb-4">{title}</p>
        {action}
      </div>
    </div>
  );
}
