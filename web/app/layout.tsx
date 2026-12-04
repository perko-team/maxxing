import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Glow Lab",
  description: "A portfolio project: AI face check-in with a simple daily routine.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text antialiased">
        <header className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
          <Link href="/" className="mono glow-text text-base font-bold uppercase text-accent">◈ Glow Lab</Link>
          <nav aria-label="Main" className="mono flex gap-4 text-xs uppercase">
            <a href="/scan" className="text-muted hover:text-text">Scan</a>
            <a href="/routine" className="text-muted hover:text-text">Routine</a>
          </nav>
        </header>
        <main className="mx-auto max-w-md px-4 pb-16">{children}</main>
      </body>
    </html>
  );
}
