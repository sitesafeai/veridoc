import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "What VeriDoc is and who it is for.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">About VeriDoc</h1>
      <p className="mt-6 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
        VeriDoc is a focused prototype for teams that move physical goods. Logistics errors often show
        up first as small differences between a commercial invoice and a packing list — wrong
        quantities, swapped SKUs, or totals that do not reconcile.
      </p>
      <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
        This app demonstrates a simple pipeline: upload two PDFs, extract text, structure data with an
        AI API, compare, and surface mismatches in plain language. It is intentionally minimal — no
        accounts, no database — so you can demo the idea quickly.
      </p>
      <h2 className="mt-10 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Built for</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-zinc-600 dark:text-zinc-400">
        <li>Operations and trade compliance reviews</li>
        <li>Freight forwarders validating paperwork before release</li>
        <li>Anyone prototyping document-AI workflows</li>
      </ul>
    </div>
  );
}
