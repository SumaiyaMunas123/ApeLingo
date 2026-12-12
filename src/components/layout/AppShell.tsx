import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { Footer } from "./Footer";
import { Header } from "./Header";

/**
 * Shared phone-width frame.
 * Padding-bottom leaves room for the fixed bottom nav.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col bg-canvas">
      <Header />
      <main className="flex-1 px-4 pb-28 pt-2">{children}</main>
      <Footer />
      <BottomNav />
    </div>
  );
}
