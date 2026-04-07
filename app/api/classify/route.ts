import { HTS_CLASSIFY_SYSTEM_PROMPT } from "@/lib/classification-prompt";
import { lookupKnownProduct, shouldAlwaysClarify } from "@/lib/hts-known-mappings";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type {
  ClassificationResult,
  ClassifyApiSuccess,
  ClassifyModeResponse,
  ClarifyQuestion,
} from "@/types/classification";
import Groq from "groq-sdk";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** MVP: fees are always on a $10,000 FOB basis (matches UI copy). */
const LANDED_COST_FOB_BASIS_USD = 10_000;

/** Ensures HTS codes are formatted as XXXX.XX.XXXX (10 digits). */
function padHtsCode(code: string): string {
  const digits = code.replace(/\D/g, "");
  if (digits.length === 0) return code;
  if (digits.length === 10) return code;
  if (digits.length > 10) {
    const d = digits.slice(0, 10);
    return `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6, 10)}`;
  }
  const padded = digits.padEnd(10, "0");
  return `${padded.slice(0, 4)}.${padded.slice(4, 6)}.${padded.slice(6, 10)}`;
}

function parseClassifyResponse(content: string): ClassifyApiSuccess {
  const trimmed = content.trim();
  let jsonStr = trimmed;
  const fence = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/m);
  if (fence) {
    jsonStr = fence[1].trim();
  }
  const parsed = JSON.parse(jsonStr) as Record<string, unknown>;

  if (parsed.mode === "clarify") {
    const message = String(parsed.message ?? "").trim();
    const rawQuestions = parsed.questions;
    if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
      throw new Error("invalid clarify shape");
    }
    const questions: ClarifyQuestion[] = rawQuestions.slice(0, 4).map((q, i) => {
      const o = q as Record<string, unknown>;
      const id = String(o.id ?? `question_${i}`);
      const question = String(o.question ?? "");
      const opts = Array.isArray(o.options) ? o.options.map((x) => String(x)) : [];
      if (opts.length < 2 || opts.length > 5) {
        throw new Error("invalid clarify options");
      }
      return { id, question, options: opts };
    });
    return {
      mode: "clarify",
      message:
        message ||
        "I need a few more details to classify this accurately.",
      questions,
    };
  }

  const htsCode = parsed.htsCode;
  if (typeof htsCode !== "string" || !htsCode) {
    throw new Error("invalid shape");
  }

  const rest = { ...parsed } as ClassificationResult & { mode?: string };
  delete (rest as { mode?: string }).mode;
  const classifyBody = rest as ClassificationResult;
  classifyBody.htsCode = padHtsCode(classifyBody.htsCode);
  return {
    mode: "classify",
    ...classifyBody,
  } as ClassifyModeResponse;
}

/** MPF from FOB; total = duty + MPF + HMF (fees only, not FOB). */
function normalizeLandedCostBreakdown(result: ClassificationResult): void {
  const lc = result.landedCostBreakdown;
  if (!lc) return;

  lc.fobBasis = LANDED_COST_FOB_BASIS_USD;
  const mpf = Math.min(
    Math.max(LANDED_COST_FOB_BASIS_USD * 0.003464, 32.71),
    485.0,
  );
  lc.mpf = Math.round(mpf * 100) / 100;

  const duty = Number(lc.dutyAmount);
  const hmf = Number(lc.hmf);
  if (![duty, hmf].every((n) => Number.isFinite(n))) return;
  lc.total = Math.round((duty + lc.mpf + hmf) * 100) / 100;
}

function logClassificationFireAndForget(
  productDescription: string,
  result: ClassificationResult,
  rawResponse: unknown,
): void {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  void supabase.from("classification_logs").insert({
    product_description: productDescription,
    hts_code: result.htsCode,
    duty_rate: result.dutyRate,
    confidence: result.confidence,
    raw_response: rawResponse as Record<string, unknown>,
  });
}

const GRAY_ZONE_CLARIFY_INSTRUCTION =
  "IMPORTANT: This product is in a gray classification zone. You MUST return mode: 'clarify' with targeted questions. Do not attempt to classify directly.";

function buildUserMessage(
  productDescription: string,
  clarifications: Record<string, string> | undefined,
  forceGrayZoneClarify: boolean,
): string {
  let base: string;
  if (!clarifications || Object.keys(clarifications).length === 0) {
    base = productDescription;
  } else {
    base = `${productDescription}\n\nUser-provided clarifications: ${JSON.stringify(clarifications)}`;
  }
  if (forceGrayZoneClarify) {
    return `${base}\n\n${GRAY_ZONE_CLARIFY_INSTRUCTION}`;
  }
  return base;
}

export async function POST(req: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const b = body as {
    productDescription?: string;
    clarifications?: Record<string, string>;
  };

  const productDescription = String(b.productDescription ?? "").trim();
  if (!productDescription) {
    return NextResponse.json(
      { error: "productDescription is required" },
      { status: 400 },
    );
  }

  let clarifications: Record<string, string> | undefined;
  if (b.clarifications && typeof b.clarifications === "object") {
    clarifications = {};
    for (const [k, v] of Object.entries(b.clarifications)) {
      if (typeof v === "string" && v.trim()) clarifications[k] = v.trim();
    }
    if (Object.keys(clarifications).length === 0) clarifications = undefined;
  }

  const known = lookupKnownProduct(productDescription);
  if (known) {
    const fobBasis = LANDED_COST_FOB_BASIS_USD;
    const dutyPct = parseFloat(known.dutyRate) / 100;
    const dutyAmount = fobBasis * dutyPct;
    const mpf = Math.min(Math.max(fobBasis * 0.003464, 32.71), 485.0);
    const hmf = fobBasis * 0.00125;
    const roundedDuty = Math.round(dutyAmount * 100) / 100;
    const roundedMpf = Math.round(mpf * 100) / 100;
    const roundedHmf = Math.round(hmf * 100) / 100;
    const total = Math.round((roundedDuty + roundedMpf + roundedHmf) * 100) / 100;

    const htsPadded = padHtsCode(known.htsCode);

    const knownResult: ClassifyModeResponse = {
      mode: "classify",
      htsCode: htsPadded,
      shortDescription: known.shortDescription,
      dutyRate: known.dutyRate,
      dutyBasis: "USITC Schedule (verified)",
      confidence: 99,
      chapterPath: [known.chapter, htsPadded],
      decisiveFactor:
        "Explicitly named heading in the USITC schedule — no GRI analysis needed; alternatives under other chapters do not apply when the product is named in the tariff.",
      reasoning: `This product has a dedicated HTS heading in the USITC schedule. ${known.shortDescription} classifies directly under ${htsPadded} — no GRI analysis required as the heading terms are unambiguous.`,
      landedCostBreakdown: {
        fobBasis,
        dutyAmount: roundedDuty,
        mpf: roundedMpf,
        hmf: roundedHmf,
        total,
      },
      flags: [
        {
          type: "ok",
          text: "Classification verified against USITC named heading",
        },
      ],
    };

    logClassificationFireAndForget(
      productDescription,
      knownResult,
      { source: "hts_known_mappings", key: htsPadded },
    );

    return NextResponse.json(knownResult);
  }

  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) {
    return NextResponse.json(
      { error: "GROQ_API_KEY is not configured" },
      { status: 500 },
    );
  }

  const groq = new Groq({ apiKey: key });
  const forceGrayZoneClarify =
    !clarifications && shouldAlwaysClarify(productDescription);
  const userContent = buildUserMessage(
    productDescription,
    clarifications,
    forceGrayZoneClarify,
  );

  let content: string;
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: HTS_CLASSIFY_SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
      temperature: 0.2,
    });
    content = completion.choices[0]?.message?.content ?? "";
  } catch (e) {
    console.error("[classify] Groq error:", e);
    return NextResponse.json(
      { error: "Classification failed" },
      { status: 500 },
    );
  }

  let result: ClassifyApiSuccess;
  try {
    result = parseClassifyResponse(content);
  } catch (e) {
    console.error("[classify] JSON parse error:", e, content.slice(0, 500));
    return NextResponse.json(
      { error: "Classification failed" },
      { status: 500 },
    );
  }

  if (result.mode === "clarify") {
    return NextResponse.json(result);
  }

  normalizeLandedCostBreakdown(result);

  logClassificationFireAndForget(productDescription, result, result);

  return NextResponse.json(result);
}
