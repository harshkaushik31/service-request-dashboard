import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/space-grotesk";
import { NetworkSimulator } from "@/components/network-simulator";
import { OfflineBanner } from "@/components/offline-banner";
import { CURRENT_EMPLOYEE } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: "Service Desk",
  description: "View and update your assigned service requests",
  // iOS: open full-screen when launched from the home screen
  appleWebApp: { capable: true, title: "Service Desk", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff4e0",
  // Let content use the full screen on notched phones; we pad with safe-area insets below.
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-cream text-ink antialiased">
        <header className="sticky top-0 z-10 border-b-2 border-ink bg-cream pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4">
            <Link href="/" className="flex h-11 items-center gap-2 text-xl font-bold">
              <span
                aria-hidden
                className="flex size-9 items-center justify-center rounded-lg border-2 border-ink bg-pending text-base shadow-[2px_2px_0_0_#000]"
              >
                SD
              </span>
              Service Desk
            </Link>
            <span className="flex items-center gap-2 truncate font-bold">
              <span className="sr-only">Signed in as</span>
              <span
                aria-hidden
                className="flex size-9 items-center justify-center rounded-full border-2 border-ink bg-accent"
              >
                {CURRENT_EMPLOYEE.charAt(0)}
              </span>
              <span>{CURRENT_EMPLOYEE}</span>
            </span>
          </div>
          <OfflineBanner />
        </header>
        <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-4xl px-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">
          <NetworkSimulator />
        </footer>
      </body>
    </html>
  );
}
