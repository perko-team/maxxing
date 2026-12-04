import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Instrument_Sans, Instrument_Serif, Geist_Mono } from "next/font/google";
import "./globals.css";

const sans = Instrument_Sans({ variable: "--font-instrument-sans", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400" });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Glow Lab",
  description: "Take a selfie, get an AI read on your skin and features, and follow a short daily routine.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${serif.variable} ${mono.variable} min-h-screen antialiased`}>
        <header className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
          <Link href="/" className="text-lg font-medium">Glow Lab</Link>
          <nav aria-label="Main" className="flex gap-4 text-sm">
            <Link href="/scan" className="text-muted transition-colors duration-150 hover:text-text">Scan</Link>
            <Link href="/routine" className="text-muted transition-colors duration-150 hover:text-text">Routine</Link>
          </nav>
        </header>
        <main className="mx-auto max-w-md px-4 pb-16">{children}</main>
      </body>
    </html>
  );
}
