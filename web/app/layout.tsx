import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Young_Serif, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const display = Young_Serif({ variable: "--font-young-serif", subsets: ["latin"], weight: "400" });
const text = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Glow Lab",
  description: "Take a selfie, get an AI read on your skin and features, and follow a short daily routine.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${text.variable} min-h-screen antialiased`}>
        <header className="mx-auto flex h-14 w-[min(1180px,calc(100%-2*max(20px,4vw)))] items-center justify-between">
          <Link href="/" className="font-display text-xl">Glow Lab</Link>
          <nav aria-label="Main" className="flex gap-4 text-sm">
            <Link href="/scan" className="text-muted transition-colors duration-150 hover:text-text">Scan</Link>
            <Link href="/routine" className="text-muted transition-colors duration-150 hover:text-text">Routine</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
