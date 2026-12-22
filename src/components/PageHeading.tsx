import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { cn } from "cn";
import { useLocation } from "react-router";

type PageHeadingProps = {
  /** Shown in the browser's tab. The heading can say more. */
  title?: string;
  className?: string;
  children: ReactNode;
};

/** The page's main heading. Takes focus after moving between pages, so screen readers say where you are. */
export function PageHeading({ title, className, children }: PageHeadingProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  // The first page of a visit has this key. Browsers already announce that one.
  const arrived = useRef(useLocation().key !== "default");

  useEffect(() => {
    document.title = title ? `${title} - caddy` : "caddy";
  }, [title]);

  useEffect(() => {
    if (arrived.current) heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1
      ref={heading}
      tabIndex={-1}
      className={cn("outline-none", className)}
    >
      {children}
    </h1>
  );
}
