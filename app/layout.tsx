import type { Metadata, Viewport } from "next";
import { DM_Sans, Unbounded } from "next/font/google";
import "./globals.css";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Unbounded({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "EuroMillions Vision Board",
  description: "Draw watch, affirmations in my own voice and a 3-day ritual for my EuroMillions line.",
  applicationName: "Vision Board",
  appleWebApp: { capable: true, title: "Vision Board", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d0b22",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${sans.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
