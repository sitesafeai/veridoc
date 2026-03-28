import type { StructuredShipment } from "@/types/shipment";

/** Deterministic fallback data so demos work when AI or PDF parsing fails. */
export function getMockInvoice(): StructuredShipment {
  return {
    items: [
      {
        description: "Cotton T-Shirt",
        quantity: 100,
        unit_price: 12.5,
        total_price: 1250,
      },
      {
        description: "Denim Jeans",
        quantity: 50,
        unit_price: 45,
        total_price: 2250,
      },
      {
        description: "Canvas Sneakers",
        quantity: 30,
        unit_price: 60,
        total_price: 1800,
      },
    ],
    total_value: 5300,
    currency: "USD",
    confidence: 0.78,
  };
}

export function getMockPackingList(): StructuredShipment {
  return {
    items: [
      {
        description: "Cotton T-Shirt",
        quantity: 90,
        unit_price: 12.5,
        total_price: 1125,
      },
      {
        description: "Denim Jeans",
        quantity: 50,
        unit_price: 45,
        total_price: 2250,
      },
      {
        description: "Leather Boots",
        quantity: 10,
        unit_price: 80,
        total_price: 800,
      },
    ],
    total_value: 4175,
    currency: "USD",
    confidence: 0.76,
  };
}
