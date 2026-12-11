import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { NetworkSimulator } from "@/components/network-simulator";
import { OfflineBanner } from "@/components/offline-banner";
import { CURRENT_EMPLOYEE } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: "Service Desk",
  description: "View and update your assigned service requests",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1d4ed8",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-slate-50 text-slate-900 antialiased">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
            <Link href="/" className="font-bold text-blue-700">
              Service Desk
            </Link>
            <span className="text-sm text-slate-600">
              Signed in as <strong className="text-slate-900">{CURRENT_EMPLOYEE}</strong>
            </span>
          </div>
          <OfflineBanner />
        </header>
        <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 pb-8">
          <NetworkSimulator />
        </footer>
      </body>
    </html>
  );
}