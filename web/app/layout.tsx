import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/Nav";
import { AppChrome } from "@/components/AppChrome";
import { LangProvider } from "@/lib/i18n";
import { RegisterSW } from "@/components/RegisterSW";
import { Secular_One, Assistant } from "next/font/google";
import "./globals.css";

const display = Secular_One({ variable: "--font-display-face", subsets: ["latin", "hebrew"], weight: "400" });
const text = Assistant({ variable: "--font-body-face", subsets: ["latin", "hebrew"] });

export const metadata: Metadata = {
  title: "Glow Lab",
  description: "Take a selfie, get an AI read on your skin and features, and follow a short daily routine.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Glow Lab", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f0f0f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${display.variable} ${text.variable} min-h-screen antialiased`}>
        <LangProvider>
        <header className="mx-auto flex h-14 w-[min(1180px,calc(100%-2*max(20px,4vw)))] items-center justify-between">
          <Nav />
        </header>
        <main>{children}</main>
        <AppChrome />
        <RegisterSW />
        </LangProvider>
      </body>
    </html>
  );
}
