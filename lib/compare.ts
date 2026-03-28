import { diceSimilarity } from "@/lib/fuzzy";
import type {
  ComparisonError,
  ShipmentItem,
  StructuredShipment,
} from "@/types/shipment";

const MATCH_THRESHOLD = 0.42;
const MONEY_EPS = 0.02;

type Pair = { invIdx: number; plIdx: number; score: number };

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= MONEY_EPS;
}

function sumLineTotals(items: ShipmentItem[]): number {
  return items.reduce((s, it) => s + it.total_price, 0);
}

/**
 * Greedy many-to-many matching by similarity, then compare quantities and line totals.
 */
export function compareShipments(
  invoice: StructuredShipment,
  packingList: StructuredShipment,
): ComparisonError[] {
  const errors: ComparisonError[] = [];
  const invItems = invoice.items ?? [];
  const plItems = packingList.items ?? [];

  const pairs: Pair[] = [];
  for (let i = 0; i < invItems.length; i++) {
    for (let j = 0; j < plItems.length; j++) {
      const score = diceSimilarity(invItems[i].description, plItems[j].description);
      pairs.push({ invIdx: i, plIdx: j, score });
    }
  }
  pairs.sort((a, b) => b.score - a.score);

  const usedI = new Set<number>();
  const usedJ = new Set<number>();

  for (const p of pairs) {
    if (p.score < MATCH_THRESHOLD) break;
    if (usedI.has(p.invIdx) || usedJ.has(p.plIdx)) continue;
    usedI.add(p.invIdx);
    usedJ.add(p.plIdx);

    const inv = invItems[p.invIdx];
    const pl = plItems[p.plIdx];

    if (!nearlyEqual(inv.quantity, pl.quantity)) {
      errors.push({
        type: "QUANTITY_MISMATCH",
        item: inv.description,
        invoice_quantity: inv.quantity,
        packing_list_quantity: pl.quantity,
        message: `Quantity differs for matched line "${inv.description}"`,
      });
    }

    if (!nearlyEqual(inv.total_price, pl.total_price)) {
      errors.push({
        type: "PRICE_INCONSISTENCY",
        item: inv.description,
        invoice_line_total: inv.total_price,
        packing_list_line_total: pl.total_price,
        message: `Line total differs for "${inv.description}"`,
      });
    }
  }

  for (let i = 0; i < invItems.length; i++) {
    if (!usedI.has(i)) {
      errors.push({
        type: "MISSING_ON_PACKING_LIST",
        item: invItems[i].description,
        invoice_quantity: invItems[i].quantity,
        message: `No packing list line matched invoice item "${invItems[i].description}"`,
      });
    }
  }

  for (let j = 0; j < plItems.length; j++) {
    if (!usedJ.has(j)) {
      errors.push({
        type: "MISSING_ON_INVOICE",
        item: plItems[j].description,
        packing_list_quantity: plItems[j].quantity,
        message: `No invoice line matched packing list item "${plItems[j].description}"`,
      });
    }
  }

  if (
    invItems.length > 0 &&
    plItems.length > 0 &&
    !nearlyEqual(invoice.total_value, packingList.total_value)
  ) {
    errors.push({
      type: "TOTAL_VALUE_MISMATCH",
      invoice_total_value: invoice.total_value,
      packing_list_total_value: packingList.total_value,
      message: "Document totals differ",
    });
  }

  const invSum = sumLineTotals(invItems);
  if (invItems.length && !nearlyEqual(invoice.total_value, invSum)) {
    errors.push({
      type: "PRICE_INCONSISTENCY",
      message: `Invoice total_value (${invoice.total_value}) does not match sum of line totals (${invSum})`,
    });
  }
  const plSum = sumLineTotals(plItems);
  if (plItems.length && !nearlyEqual(packingList.total_value, plSum)) {
    errors.push({
      type: "PRICE_INCONSISTENCY",
      message: `Packing list total_value (${packingList.total_value}) does not match sum of line totals (${plSum})`,
    });
  }

  return errors;
}
