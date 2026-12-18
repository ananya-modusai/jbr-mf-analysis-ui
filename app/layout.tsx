import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app/app-shell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Modus AI", template: "%s · Modus AI" },
  description: "Modus AI workspace",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable}`}>
      {/* Browser extensions add attributes to <body>; this silences that one warning and nothing deeper. */}
      <body suppressHydrationWarning className="font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
