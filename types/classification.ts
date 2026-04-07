export type ClassificationFlag = {
  type: "ok" | "warn";
  text: string;
};

export type LandedCostBreakdown = {
  fobBasis: number;
  dutyAmount: number;
  mpf: number;
  hmf: number;
  total: number;
};

export type ClassificationResult = {
  htsCode: string;
  shortDescription: string;
  dutyRate: string;
  dutyBasis: string;
  confidence: number;
  chapterPath: string[];
  /** The single attribute or rule that determined this vs the next alternative. */
  decisiveFactor?: string;
  reasoning: string;
  landedCostBreakdown: LandedCostBreakdown;
  flags: ClassificationFlag[];
};

/** Successful classification returned by the API (mode discriminant). */
export type ClassifyModeResponse = ClassificationResult & { mode: "classify" };

export type ClarifyQuestion = {
  id: string;
  question: string;
  options: string[];
};

export type ClarifyModeResponse = {
  mode: "clarify";
  message: string;
  questions: ClarifyQuestion[];
};

export type ClassifyApiSuccess = ClassifyModeResponse | ClarifyModeResponse;
