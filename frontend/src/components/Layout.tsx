import type { ReactNode } from "react";
import { MenuMusic } from "./MenuMusic";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <MenuMusic />
      <div className="pointer-events-none absolute inset-0 bg-runes opacity-90" />
      <div className="pointer-events-none absolute inset-0 mist opacity-70" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8">{children}</div>
    </div>
  );
}
