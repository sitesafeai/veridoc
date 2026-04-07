"use client";

import type {
  ClassifyModeResponse,
  ClarifyModeResponse,
  ClassificationResult,
} from "@/types/classification";
import { useState } from "react";

function formatHtsCode(code: string): string {
  const digits = code.replace(/\D/g, "");
  if (digits.length === 0) return code;
  const core = digits.length > 10 ? digits.slice(0, 10) : digits.padEnd(10, "0");
  return `${core.slice(0, 4)}.${core.slice(4, 6)}.${core.slice(6, 10)}`;
}

const EXAMPLES = [
  "Frozen mango chunks from Colombia",
  "Men's leather dress shoes from Brazil",
  "Refined avocado oil, bottled",
  "Knit cotton t-shirts",
  "Stainless steel cookware set",
] as const;

function Spinner({ sm }: { sm?: boolean }) {
  return (
    <div
      className={
        sm
          ? "h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-white dark:border-zinc-600 dark:border-t-emerald-100"
          : "h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-emerald-600 dark:border-zinc-700 dark:border-t-emerald-400"
      }
      role="status"
      aria-label="Loading"
    />
  );
}

function isClarifyPayload(
  data: unknown,
): data is ClarifyModeResponse {
  return (
    typeof data === "object" &&
    data !== null &&
    (data as { mode?: string }).mode === "clarify" &&
    Array.isArray((data as ClarifyModeResponse).questions)
  );
}

function isClassifyPayload(data: unknown): data is ClassifyModeResponse {
  if (typeof data !== "object" || data === null) return false;
  const d = data as { mode?: string; htsCode?: string };
  if (d.mode === "classify") return true;
  return typeof d.htsCode === "string" && !!d.htsCode;
}

function toClassifyResult(data: unknown): ClassificationResult {
  const d = data as ClassifyModeResponse & ClassificationResult;
  const {
    mode: _m,
    ...rest
  } = d as ClassifyModeResponse & Record<string, unknown>;
  return rest as ClassificationResult;
}

export default function ClassifyPage() {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClassifyModeResponse | null>(null);

  const [clarify, setClarify] = useState<ClarifyModeResponse | null>(null);
  const [originalDescription, setOriginalDescription] = useState("");
  const [clarificationAnswers, setClarificationAnswers] = useState<
    Record<string, string>
  >({});

  function resetClarify() {
    setClarify(null);
    setOriginalDescription("");
    setClarificationAnswers({});
  }

  async function postClassify(body: {
    productDescription: string;
    clarifications?: Record<string, string>;
  }) {
    const res = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as unknown;
    if (!res.ok || (data && typeof data === "object" && "error" in data)) {
      setError(
        typeof (data as { error?: string }).error === "string"
          ? (data as { error: string }).error
          : "Classification failed — try rephrasing your description.",
      );
      return;
    }
    if (isClarifyPayload(data)) {
      setClarify(data);
      setClarificationAnswers({});
      setResult(null);
      setOriginalDescription(body.productDescription);
      return;
    }
    if (isClassifyPayload(data)) {
      resetClarify();
      setResult(
        data.mode === "classify"
          ? data
          : ({ ...data, mode: "classify" } as ClassifyModeResponse),
      );
      return;
    }
    setError("Classification failed — try rephrasing your description.");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    resetClarify();
    const trimmed = description.trim();
    if (!trimmed) return;
    setLoading(true);
    try {
      await postClassify({ productDescription: trimmed });
    } catch {
      setError("Classification failed — try rephrasing your description.");
    } finally {
      setLoading(false);
    }
  }

  async function onClarifySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!originalDescription.trim()) return;
    const qs = clarify?.questions ?? [];
    const allAnswered = qs.every((q) => clarificationAnswers[q.id]?.trim());
    if (!allAnswered) return;
    setError(null);
    setLoading(true);
    try {
      await postClassify({
        productDescription: originalDescription,
        clarifications: clarificationAnswers,
      });
    } catch {
      setError("Classification failed — try rephrasing your description.");
    } finally {
      setLoading(false);
    }
  }

  const lc = result ? toClassifyResult(result).landedCostBreakdown : null;
  const displayResult = result ? toClassifyResult(result) : null;

  const allQuestionsAnswered =
    !!clarify &&
    clarify.questions.every((q) => !!clarificationAnswers[q.id]?.trim());

  return (
    <div className="w-full py-2 sm:py-4">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          HTS Classification
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Describe a product to get its 10-digit HTS code, duty rate, and landed cost estimate.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setDescription(ex);
                setResult(null);
                setError(null);
                resetClarify();
              }}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-left text-xs text-zinc-700 transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
            >
              {ex}
            </button>
          ))}
        </div>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="e.g. Frozen mango chunks from Colombia"
          className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />

        <button
          type="submit"
          disabled={loading || !description.trim()}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {loading && !clarify ? (
            <>
              <Spinner sm />
              Querying HTS schedule…
            </>
          ) : (
            "Classify"
          )}
        </button>
      </form>

      {clarify && (
        <form
          onSubmit={onClarifySubmit}
          className="mt-8 space-y-6 rounded-xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              A few quick questions
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Your answers will determine the correct HTS heading.
            </p>
            <p className="mt-3 text-sm text-zinc-800 dark:text-zinc-200">
              {clarify.message}
            </p>
          </div>

          <div className="flex flex-col gap-6">
            {clarify.questions.map((q) => (
              <div key={q.id} className="space-y-2">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {q.question}
                </p>
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  {q.options.map((opt) => {
                    const selected = clarificationAnswers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setClarificationAnswers((prev) => ({
                            ...prev,
                            [q.id]: opt,
                          }))
                        }
                        className={
                          selected
                            ? "rounded-lg border-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-left text-sm text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-50"
                            : "rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-sm text-zinc-800 transition hover:border-emerald-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                        }
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || !allQuestionsAnswered}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {loading ? (
              <>
                <Spinner sm />
                Querying HTS schedule…
              </>
            ) : (
              "Classify now"
            )}
          </button>
        </form>
      )}

      {error && (
        <p
          className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100"
          role="alert"
        >
          Classification failed — try rephrasing your description.
        </p>
      )}

      {displayResult && !loading && !clarify && (
        <div className="mt-10 space-y-8">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-3xl font-semibold tracking-tight text-emerald-700 dark:text-emerald-400">
                  {formatHtsCode(displayResult.htsCode)}
                </p>
                <p className="mt-2 text-lg text-zinc-800 dark:text-zinc-200">
                  {displayResult.shortDescription}
                </p>
              </div>
              <span className="inline-flex w-fit shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100">
                {Math.min(100, Math.max(0, Math.round(displayResult.confidence)))}% confidence
              </span>
            </div>

            <nav
              className="mt-6 flex flex-wrap items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400"
              aria-label="Classification path"
            >
              {(displayResult.chapterPath ?? []).map((segment, i) => (
                <span key={i} className="flex items-center gap-1">
                  {i > 0 && <span className="text-zinc-400">→</span>}
                  <span className="max-w-[min(100%,12rem)] truncate sm:max-w-none">{segment}</span>
                </span>
              ))}
            </nav>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Duty rate</p>
              <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {displayResult.dutyRate}
              </p>
              <p className="mt-1 text-xs text-zinc-500">{displayResult.dutyBasis}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">MPF (est.)</p>
              <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {lc != null ? `$${Number(lc.mpf).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Merchandise processing fee</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Total (on $10k FOB)
              </p>
              <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {lc != null
                  ? `$${Number(lc.total).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Duty + fees (indicative)</p>
            </div>
          </div>

          {lc && (
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Fee breakdown (FOB ${Number(lc.fobBasis).toLocaleString("en-US")})
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[280px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-700">
                      <th className="py-2 pr-4 font-medium">Item</th>
                      <th className="py-2 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="text-zinc-800 dark:text-zinc-200">
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-4">Duty</td>
                      <td className="py-2 text-right tabular-nums">
                        ${Number(lc.dutyAmount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-4">MPF</td>
                      <td className="py-2 text-right tabular-nums">
                        ${Number(lc.mpf).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 pr-4">HMF</td>
                      <td className="py-2 text-right tabular-nums">
                        ${Number(lc.hmf).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="font-medium text-zinc-900 dark:text-zinc-50">
                      <td className="py-2 pr-4">Total</td>
                      <td className="py-2 text-right tabular-nums">
                        ${Number(lc.total).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {displayResult.decisiveFactor?.trim() ? (
            <div className="rounded-xl border-l-4 border-emerald-600 bg-emerald-50/80 px-4 py-3 dark:border-emerald-500 dark:bg-emerald-950/35">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900 dark:text-emerald-200">
                DECISIVE RULE
              </p>
              <p className="mt-1 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                {displayResult.decisiveFactor}
              </p>
            </div>
          ) : null}

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Plain-English reasoning
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {displayResult.reasoning}
            </p>
          </div>

          {displayResult.flags && displayResult.flags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {displayResult.flags.map((f, i) => (
                <span
                  key={i}
                  className={
                    f.type === "warn"
                      ? "rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100"
                      : "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-950 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-100"
                  }
                >
                  {f.text}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
