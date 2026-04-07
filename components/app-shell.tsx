"use client";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { usePathname } from "next/navigation";

/** Routes that use the app chrome (sidebar); no marketing footer here. */
function isWorkspacePath(pathname: string): boolean {
  return (
    pathname === "/analyze" ||
    pathname.startsWith("/analyze/") ||
    pathname === "/classify" ||
    pathname.startsWith("/classify/")
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspace = isWorkspacePath(pathname);

  return (
    <div className="flex min-h-full flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <SiteHeader />
      <main
        className={
          workspace
            ? "min-h-0 flex-1"
            : ""
        }
      >
        {children}
      </main>
      {!workspace && <SiteFooter />}
    </div>
  );
}
