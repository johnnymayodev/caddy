import type { ReactNode } from "react";

/** Full-height page: content scrolls, and the main action stays at the bottom. */
export function Screen({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col">
      <main className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-5">{children}</main>
      <footer className="flex shrink-0 flex-col gap-3 p-5 pt-3">{footer}</footer>
    </div>
  );
}
