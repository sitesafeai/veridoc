import { hasAiCredentials } from "@/lib/ai-config";
import { compareShipments } from "@/lib/compare";
import { getMockInvoice, getMockPackingList } from "@/lib/mock-data";
import { extractPdfText } from "@/lib/pdf";
import { structureWithOpenAI } from "@/lib/structure-document";
import type { AnalyzeResponse, StructuredShipment } from "@/types/shipment";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_BYTES = 12 * 1024 * 1024;

async function extractOrWarn(
  file: File | null,
  label: string,
  warnings: string[],
): Promise<string> {
  if (!file || file.size === 0) {
    warnings.push(`${label}: no file uploaded.`);
    return "";
  }
  if (file.size > MAX_BYTES) {
    warnings.push(`${label}: file exceeds ${MAX_BYTES} bytes.`);
    return "";
  }
  const buf = Buffer.from(await file.arrayBuffer());
  try {
    const text = await extractPdfText(buf);
    if (!text.trim()) {
      warnings.push(`${label}: no extractable text (empty or scanned PDF without text layer).`);
      return "";
    }
    return text;
  } catch {
    warnings.push(`${label}: could not parse PDF.`);
    return "";
  }
}

async function structureDocument(
  rawText: string,
  kind: "invoice" | "packing_list",
  warnings: string[],
): Promise<{ data: StructuredShipment; usedMock: boolean }> {
  if (!hasAiCredentials()) {
    warnings.push(
      "No AI key set (use GROQ_API_KEY for free tier, or OPENAI_API_KEY); using built-in demo data.",
    );
    return {
      data: kind === "invoice" ? getMockInvoice() : getMockPackingList(),
      usedMock: true,
    };
  }
  if (!rawText.trim()) {
    warnings.push(
      `${kind === "invoice" ? "Commercial Invoice" : "Packing List"}: no text — using demo data.`,
    );
    return {
      data: kind === "invoice" ? getMockInvoice() : getMockPackingList(),
      usedMock: true,
    };
  }
  try {
    const data = await structureWithOpenAI(rawText, kind);
    return { data, usedMock: false };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    warnings.push(
      `${kind === "invoice" ? "Invoice" : "Packing list"} AI structuring failed (${msg}); using demo data.`,
    );
    return {
      data: kind === "invoice" ? getMockInvoice() : getMockPackingList(),
      usedMock: true,
    };
  }
}

export async function POST(req: Request): Promise<NextResponse<AnalyzeResponse>> {
  try {
    const form = await req.formData();
    const invoiceFile = form.get("invoice");
    const packingFile = form.get("packingList");

    if (!(invoiceFile instanceof File) || !(packingFile instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Please upload both a Commercial Invoice and a Packing List PDF." },
        { status: 400 },
      );
    }

    const warnings: string[] = [];

    const [invoiceText, packingText] = await Promise.all([
      extractOrWarn(invoiceFile, "Commercial Invoice", warnings),
      extractOrWarn(packingFile, "Packing List", warnings),
    ]);

    const [invResult, plResult] = await Promise.all([
      structureDocument(invoiceText, "invoice", warnings),
      structureDocument(packingText, "packing_list", warnings),
    ]);

    const invoice = invResult.data;
    const packingList = plResult.data;

    const errors = compareShipments(invoice, packingList);

    const invoiceConfidence =
      typeof invoice.confidence === "number" ? invoice.confidence : 0.75;
    const packingListConfidence =
      typeof packingList.confidence === "number" ? packingList.confidence : 0.75;

    return NextResponse.json({
      ok: true,
      invoice,
      packingList,
      errors,
      invoiceUsedMock: invResult.usedMock,
      packingListUsedMock: plResult.usedMock,
      invoiceConfidence,
      packingListConfidence,
      warnings,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unexpected server error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
