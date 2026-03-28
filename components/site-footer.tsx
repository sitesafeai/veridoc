import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-200 bg-zinc-50 py-10 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-zinc-900 dark:text-zinc-50">
            Veri<span className="text-emerald-600 dark:text-emerald-400">Doc</span>
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Verify trade documents before they cost you.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400">
          <Link href="/about" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            About
          </Link>
          <Link href="/product" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            Product
          </Link>
          <Link href="/pricing" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            Pricing
          </Link>
          <Link href="/contact" className="hover:text-zinc-900 dark:hover:text-zinc-200">
            Contact
          </Link>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-6xl px-4 text-center text-xs text-zinc-400 sm:px-6 lg:px-8">
        © {new Date().getFullYear()} VeriDoc. Prototype — not production software.
      </p>
    </footer>
  );
}
