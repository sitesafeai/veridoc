import { ShipmentAnalyzer } from "@/components/shipment-analyzer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product",
  description: "Upload PDFs and run shipment document comparison.",
};

export default function ProductPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <ShipmentAnalyzer />
    </div>
  );
}
