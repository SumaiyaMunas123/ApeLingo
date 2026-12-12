import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { Header } from "./Header";

/**
 * Shared phone-width frame.
 * Padding-bottom leaves room for the fixed bottom nav.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh max-w-lg bg-canvas">
      <Header />
      <main className="px-4 pb-28 pt-2">{children}</main>
      <BottomNav />
    </div>
  );
}
