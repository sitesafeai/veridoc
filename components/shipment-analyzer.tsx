"use client";

import type {
  AnalyzeResponse,
  AnalyzeSuccess,
  ComparisonError,
  ShipmentItem,
} from "@/types/shipment";
import { useCallback, useMemo, useState } from "react";

function normalizeDesc(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

function rowHasIssue(description: string, errors: ComparisonError[]): boolean {
  const d = normalizeDesc(description);
  return errors.some((e) => {
    if (e.type === "TOTAL_VALUE_MISMATCH") return false;
    if (!e.item) return false;
    return normalizeDesc(e.item) === d;
  });
}

function TableBlock({
  title,
  subtitle,
  items,
  totalValue,
  currency,
  confidence,
  usedMock,
  errors,
}: {
  title: string;
  subtitle: string;
  items: ShipmentItem[];
  totalValue: number;
  currency: string;
  confidence: number;
  usedMock: boolean;
  errors: ComparisonError[];
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{title}</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
        </div>
        <div className="text-right text-xs text-zinc-500 dark:text-zinc-400">
          <div>Confidence: {(confidence * 100).toFixed(0)}%</div>
          {usedMock && (
            <span className="mt-1 inline-block rounded bg-amber-100 px-2 py-0.5 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              Demo data
            </span>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              <th className="py-2 pr-3 font-medium">Description</th>
              <th className="py-2 pr-3 font-medium">Qty</th>
              <th className="py-2 pr-3 font-medium">Unit</th>
              <th className="py-2 font-medium">Line total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row, i) => {
              const bad = rowHasIssue(row.description, errors);
              return (
                <tr
                  key={`${row.description}-${i}`}
                  className={
                    bad
                      ? "bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-100"
                      : "border-b border-zinc-100 dark:border-zinc-900"
                  }
                >
                  <td className="py-2 pr-3 align-top">{row.description}</td>
                  <td className="py-2 pr-3 align-top">{row.quantity}</td>
                  <td className="py-2 pr-3 align-top">
                    {currency} {row.unit_price.toFixed(2)}
                  </td>
                  <td className="py-2 align-top">
                    {currency} {row.total_price.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-between border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
        <span className="text-zinc-600 dark:text-zinc-400">Document total</span>
        <span
          className={
            errors.some((e) => e.type === "TOTAL_VALUE_MISMATCH")
              ? "font-semibold text-red-600 dark:text-red-400"
              : "font-semibold text-zinc-900 dark:text-zinc-100"
          }
        >
          {currency} {totalValue.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

function ErrorList({ errors }: { errors: ComparisonError[] }) {
  if (!errors.length) {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">
        No mismatches detected between the two structured documents.
      </p>
    );
  }
  return (
    <ul className="space-y-2 text-sm">
      {errors.map((e, idx) => (
        <li
          key={`${e.type}-${idx}`}
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100"
        >
          <span className="font-mono text-xs font-semibold">{e.type}</span>
          {e.item && <span className="ml-2 font-medium">— {e.item}</span>}
          <div className="mt-1 text-xs opacity-90">
            {e.message}
            {e.type === "QUANTITY_MISMATCH" && (
              <span>
                {" "}
                (invoice: {e.invoice_quantity}, packing list: {e.packing_list_quantity})
              </span>
            )}
            {e.type === "PRICE_INCONSISTENCY" && e.item && (
              <span>
                {" "}
                (invoice line: {e.invoice_line_total}, packing list: {e.packing_list_line_total})
              </span>
            )}
            {e.type === "TOTAL_VALUE_MISMATCH" && (
              <span>
                {" "}
                (invoice: {e.invoice_total_value}, packing list: {e.packing_list_total_value})
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ShipmentAnalyzer() {
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [packingFile, setPackingFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeSuccess | null>(null);

  const canSubmit = invoiceFile && packingFile && !loading;

  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setClientError(null);
      setResult(null);
      if (!invoiceFile || !packingFile) {
        setClientError("Please choose both PDF files.");
        return;
      }
      setLoading(true);
      try {
        const fd = new FormData();
        fd.append("invoice", invoiceFile);
        fd.append("packingList", packingFile);
        const res = await fetch("/api/analyze", { method: "POST", body: fd });
        const data = (await res.json()) as AnalyzeResponse;
        if (!data.ok) {
          setClientError(data.error || "Request failed");
          return;
        }
        setResult(data);
      } catch {
        setClientError("Network error — try again.");
      } finally {
        setLoading(false);
      }
    },
    [invoiceFile, packingFile],
  );

  const downloadReport = useCallback(() => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shipment-error-report.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [result]);

  const errorCount = useMemo(() => result?.errors.length ?? 0, [result]);

  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Shipment Error Detection
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Upload a Commercial Invoice and Packing List (PDF). VeriDoc extracts text, structures line
          items with AI, compares both documents, and lists quantity, line, and total mismatches.
        </p>
      </header>

      <form
        onSubmit={onSubmit}
        className="mb-10 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Commercial Invoice (PDF)
            <input
              type="file"
              accept="application/pdf"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-white file:hover:bg-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:file:bg-zinc-100 dark:file:text-zinc-900"
              onChange={(e) => setInvoiceFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Packing List (PDF)
            <input
              type="file"
              accept="application/pdf"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-white file:hover:bg-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:file:bg-zinc-100 dark:file:text-zinc-900"
              onChange={(e) => setPackingFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {loading ? "Analyzing…" : "Analyze Shipment"}
          </button>
          {result && (
            <button
              type="button"
              onClick={downloadReport}
              className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Download Report
            </button>
          )}
        </div>
      </form>

      {loading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-xl bg-white px-6 py-4 text-sm shadow-lg dark:bg-zinc-900">
            Extracting PDFs and calling AI…
          </div>
        </div>
      )}

      {clientError && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100">
          {clientError}
        </div>
      )}

      {result && (
        <section className="space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-lg font-semibold">Summary</h2>
            <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {errorCount} {errorCount === 1 ? "Error" : "Errors"} Detected
            </p>
            {result.warnings.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-amber-800 dark:text-amber-200">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            )}
            <div className="mt-4">
              <ErrorList errors={result.errors} />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <TableBlock
              title="Commercial Invoice"
              subtitle="Structured line items"
              items={result.invoice.items}
              totalValue={result.invoice.total_value}
              currency={result.invoice.currency}
              confidence={result.invoiceConfidence}
              usedMock={result.invoiceUsedMock}
              errors={result.errors}
            />
            <TableBlock
              title="Packing List"
              subtitle="Structured line items"
              items={result.packingList.items}
              totalValue={result.packingList.total_value}
              currency={result.packingList.currency}
              confidence={result.packingListConfidence}
              usedMock={result.packingListUsedMock}
              errors={result.errors}
            />
          </div>
        </section>
      )}
    </>
  );
}
