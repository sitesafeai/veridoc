export type ShipmentItem = {
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

export type StructuredShipment = {
  items: ShipmentItem[];
  total_value: number;
  currency: string;
  confidence?: number;
};

export type ComparisonErrorType =
  | "QUANTITY_MISMATCH"
  | "MISSING_ON_PACKING_LIST"
  | "MISSING_ON_INVOICE"
  | "PRICE_INCONSISTENCY"
  | "TOTAL_VALUE_MISMATCH";

export type ComparisonError = {
  type: ComparisonErrorType;
  item?: string;
  invoice_quantity?: number;
  packing_list_quantity?: number;
  invoice_line_total?: number;
  packing_list_line_total?: number;
  invoice_total_value?: number;
  packing_list_total_value?: number;
  message?: string;
};

export type AnalyzeSuccess = {
  ok: true;
  invoice: StructuredShipment;
  packingList: StructuredShipment;
  errors: ComparisonError[];
  invoiceUsedMock: boolean;
  packingListUsedMock: boolean;
  invoiceConfidence: number;
  packingListConfidence: number;
  warnings: string[];
};

export type AnalyzeFailure = {
  ok: false;
  error: string;
};

export type AnalyzeResponse = AnalyzeSuccess | AnalyzeFailure;
