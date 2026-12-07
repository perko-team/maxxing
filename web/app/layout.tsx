import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/Nav";
import { AppChrome } from "@/components/AppChrome";
import { RegisterSW } from "@/components/RegisterSW";
import { Young_Serif, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const display = Young_Serif({ variable: "--font-young-serif", subsets: ["latin"], weight: "400" });
const text = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"] });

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
    <html lang="en">
      <body className={`${display.variable} ${text.variable} min-h-screen antialiased`}>
        <header className="mx-auto flex h-14 w-[min(1180px,calc(100%-2*max(20px,4vw)))] items-center justify-between">
          <Nav />
        </header>
        <main>{children}</main>
        <AppChrome />
        <RegisterSW />
      </body>
    </html>
  );
}
