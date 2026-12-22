import type { ReactNode } from "react";
import { cn } from "cn";

type ScreenProps = {
  /** Stays above the scrolling content. */
  header?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  mainClassName?: string;
};

/** Full-height page: content scrolls, and the main action stays at the bottom. */
export function Screen({ header, children, footer, mainClassName }: ScreenProps) {
  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col">
      {header && <header className="flex shrink-0 items-center justify-between gap-2 p-5 pb-3">{header}</header>}
      <main className={cn("flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-5", mainClassName)}>{children}</main>
      <footer className="flex shrink-0 flex-col gap-3 p-5 pt-3">{footer}</footer>
    </div>
  );
}
