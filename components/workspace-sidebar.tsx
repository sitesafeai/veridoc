"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const workspaceNav = [
  { href: "/analyze", label: "Analyze" },
  { href: "/classify", label: "Classify" },
] as const;

export function WorkspaceSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = (href: string) => {
    const active =
      pathname === href || (href !== "/" && pathname.startsWith(href));
    return active
      ? "rounded-lg bg-emerald-100 px-3 py-2 text-sm font-medium text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100"
      : "rounded-lg px-3 py-2 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100";
  };

  const NavLinks = () => (
    <nav className="flex flex-col gap-1" aria-label="App">
      {workspaceNav.map(({ href, label }) => (
        <Link key={href} href={href} className={linkClass(href)}>
          {label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="relative shrink-0 lg:w-56">
      <div className="flex flex-col border-b border-zinc-200 dark:border-zinc-800 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-1 py-3 lg:hidden">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            App menu
          </span>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="workspace-drawer"
            aria-label="Open menu"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            onClick={() => setOpen(true)}
          >
            Menu
          </button>
        </div>

        <aside className="hidden flex-col p-1 lg:flex">
          <Link
            href="/analyze"
            className="mb-4 block px-2 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
          >
            Veri<span className="text-emerald-600 dark:text-emerald-400">Doc</span>
          </Link>
          <p className="mb-3 px-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
            App
          </p>
          <NavLinks />
        </aside>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" id="workspace-drawer">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-[min(18rem,85vw)] flex-col border-r border-zinc-200 bg-zinc-50 p-4 shadow-xl dark:border-zinc-700 dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between">
              <Link
                href="/analyze"
                className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
                onClick={() => setOpen(false)}
              >
                Veri<span className="text-emerald-600 dark:text-emerald-400">Doc</span>
              </Link>
              <button
                type="button"
                className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
            <p className="mb-2 px-1 text-xs font-medium uppercase tracking-wide text-zinc-500">
              App
            </p>
            <NavLinks />
          </aside>
        </div>
      )}
    </div>
  );
}
