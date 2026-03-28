import Link from "next/link";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
          Shipment intelligence
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          Catch invoice errors before they leave the dock
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          VeriDoc reads your Commercial Invoice and Packing List, structures line items with AI, and
          highlights quantity, price, and total mismatches — in one clean report.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/product"
            className="inline-flex rounded-lg bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            Open the analyzer
          </Link>
          <Link
            href="/pricing"
            className="inline-flex rounded-lg border border-zinc-300 bg-white px-6 py-3 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            View pricing
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-20 grid max-w-5xl gap-8 sm:grid-cols-3">
        {[
          {
            title: "AI extraction",
            body: "Pulls line items, quantities, and totals from messy PDFs — no manual retyping.",
          },
          {
            title: "Side-by-side compare",
            body: "Fuzzy-matches descriptions and flags what does not line up between documents.",
          },
          {
            title: "Exportable report",
            body: "Download a JSON report you can archive or plug into your own workflow.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-zinc-200 bg-white p-6 text-left shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">{card.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{card.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
