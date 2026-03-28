import { getChatModel, getOpenAICompatibleClient } from "@/lib/ai-config";
import type { StructuredShipment } from "@/types/shipment";

const SYSTEM = `You extract structured commercial shipment data from raw OCR/PDF text.
Return ONLY valid JSON (no markdown) with this exact shape:
{
  "items": [
    {
      "description": "string",
      "quantity": number,
      "unit_price": number,
      "total_price": number
    }
  ],
  "total_value": number,
  "currency": "string",
  "confidence": number
}

Rules:
- Normalize messy labels and number formats; use a sensible currency code (e.g. USD).
- If a line total is missing but unit_price and quantity exist, compute total_price = unit_price * quantity.
- If document total is missing but line items exist, set total_value to the sum of line total_price values.
- confidence must be between 0 and 1 reflecting how clear and complete the source text was.
- If the text is empty or unusable, return items: [], total_value: 0, currency: "USD", confidence: 0.1.`;

function coerceShipment(raw: unknown): StructuredShipment {
  if (!raw || typeof raw !== "object") {
    return { items: [], total_value: 0, currency: "USD", confidence: 0 };
  }
  const o = raw as Record<string, unknown>;
  const itemsIn = Array.isArray(o.items) ? o.items : [];
  const items = itemsIn.map((row) => {
    const r = row as Record<string, unknown>;
    const qty = Number(r.quantity);
    const unit = Number(r.unit_price);
    let line = Number(r.total_price);
    if (!Number.isFinite(line) && Number.isFinite(qty) && Number.isFinite(unit)) {
      line = qty * unit;
    }
    return {
      description: String(r.description ?? "").trim() || "Unknown item",
      quantity: Number.isFinite(qty) ? qty : 0,
      unit_price: Number.isFinite(unit) ? unit : 0,
      total_price: Number.isFinite(line) ? line : 0,
    };
  });
  let total = Number(o.total_value);
  if (!Number.isFinite(total)) {
    total = items.reduce((s, it) => s + it.total_price, 0);
  }
  const currency = String(o.currency ?? "USD").slice(0, 8) || "USD";
  let conf = Number(o.confidence);
  if (!Number.isFinite(conf)) conf = 0.75;
  conf = Math.min(1, Math.max(0, conf));
  return {
    items,
    total_value: total,
    currency,
    confidence: conf,
  };
}

export async function structureWithOpenAI(
  rawText: string,
  label: "invoice" | "packing_list",
): Promise<StructuredShipment> {
  const openai = getOpenAICompatibleClient();
  if (!openai) {
    throw new Error("No AI API key configured (GROQ_API_KEY or OPENAI_API_KEY)");
  }

  const user = `Document type hint: ${label === "invoice" ? "Commercial Invoice" : "Packing List"}.

---BEGIN TEXT---
${rawText.slice(0, 120_000)}
---END TEXT---`;

  const completion = await openai.chat.completions.create({
    model: getChatModel(),
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: user },
    ],
    response_format: { type: "json_object" },
    temperature: 0.2,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Empty model response");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Model returned non-JSON");
  }

  return coerceShipment(parsed);
}
