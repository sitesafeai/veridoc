export const HTS_KNOWN_MAPPINGS: Record<
  string,
  {
    htsCode: string;
    shortDescription: string;
    dutyRate: string;
    chapter: string;
  }
> = {
  honey: {
    htsCode: "0409.00.0000",
    shortDescription: "Natural honey",
    dutyRate: "0%",
    chapter: "Ch. 04 – Dairy, eggs, honey",
  },
  "natural honey": {
    htsCode: "0409.00.0000",
    shortDescription: "Natural honey",
    dutyRate: "0%",
    chapter: "Ch. 04 – Dairy, eggs, honey",
  },
  coffee: {
    htsCode: "0901.11.0000",
    shortDescription: "Coffee, not roasted, not decaf",
    dutyRate: "0%",
    chapter: "Ch. 09 – Coffee, tea, spices",
  },
  "roasted coffee": {
    htsCode: "0901.21.0000",
    shortDescription: "Coffee, roasted, not decaf",
    dutyRate: "0%",
    chapter: "Ch. 09 – Coffee, tea, spices",
  },
  bananas: {
    htsCode: "0803.90.0000",
    shortDescription: "Bananas, fresh or dried",
    dutyRate: "0%",
    chapter: "Ch. 08 – Edible fruit",
  },
  avocados: {
    htsCode: "0804.40.0000",
    shortDescription: "Avocados, fresh or dried",
    dutyRate: "0%",
    chapter: "Ch. 08 – Edible fruit",
  },
  "fresh mango": {
    htsCode: "0804.50.4020",
    shortDescription: "Mangoes, fresh",
    dutyRate: "0%",
    chapter: "Ch. 08 – Edible fruit",
  },
  "frozen mango": {
    htsCode: "0811.90.4000",
    shortDescription: "Mangoes, frozen",
    dutyRate: "0%",
    chapter: "Ch. 08 – Edible fruit",
  },
  "avocado oil": {
    htsCode: "1515.90.8080",
    shortDescription: "Fixed vegetable oils, other",
    dutyRate: "3.2%",
    chapter: "Ch. 15 – Vegetable fats and oils",
  },
  laptop: {
    htsCode: "8471.30.0100",
    shortDescription: "Portable automatic data processing machines",
    dutyRate: "0%",
    chapter: "Ch. 84 – Machinery",
  },
  "laptop computer": {
    htsCode: "8471.30.0100",
    shortDescription: "Portable automatic data processing machines",
    dutyRate: "0%",
    chapter: "Ch. 84 – Machinery",
  },
  smartphone: {
    htsCode: "8517.12.0050",
    shortDescription: "Smartphones",
    dutyRate: "0%",
    chapter: "Ch. 85 – Electrical machinery",
  },
  "mobile phone": {
    htsCode: "8517.12.0050",
    shortDescription: "Smartphones",
    dutyRate: "0%",
    chapter: "Ch. 85 – Electrical machinery",
  },
  "t-shirt": {
    htsCode: "6109.10.0012",
    shortDescription: "T-shirts, knit, cotton, men's",
    dutyRate: "16.5%",
    chapter: "Ch. 61 – Knit apparel",
  },
  "cotton t-shirt": {
    htsCode: "6109.10.0012",
    shortDescription: "T-shirts, knit, cotton",
    dutyRate: "16.5%",
    chapter: "Ch. 61 – Knit apparel",
  },
};

export type KnownHeadingMapping =
  (typeof HTS_KNOWN_MAPPINGS)[keyof typeof HTS_KNOWN_MAPPINGS];

export function lookupKnownProduct(
  description: string,
): KnownHeadingMapping | null {
  const lower = description.toLowerCase();
  let bestMatch: string | null = null;
  for (const key of Object.keys(HTS_KNOWN_MAPPINGS)) {
    if (lower.includes(key)) {
      if (!bestMatch || key.length > bestMatch.length) {
        bestMatch = key;
      }
    }
  }
  return bestMatch ? HTS_KNOWN_MAPPINGS[bestMatch] : null;
}

/** Products that need attributes before classification — prefer clarify via Groq. */
export const HTS_ALWAYS_CLARIFY: string[] = [
  "scooter",
  "electric scooter",
  "e-scooter",
  "smartwatch",
  "smart watch",
  "wearable",
  "fitness tracker",
  "drone",
  "watch",
  "sunglasses",
  "glasses",
  "supplement",
  "vitamin",
  "ride-on",
  "electric bike",
  "e-bike",
  "electric motorcycle",
  "hoverboard",
  "segway",
  "electric skateboard",
];

/**
 * Longest phrase wins; "watch" uses a word boundary so "wristwatch" does not match.
 */
export function shouldAlwaysClarify(description: string): boolean {
  const lower = description.toLowerCase();
  const sorted = [...HTS_ALWAYS_CLARIFY].sort((a, b) => b.length - a.length);
  for (const term of sorted) {
    const t = term.toLowerCase();
    if (t.includes(" ")) {
      if (lower.includes(t)) return true;
    } else if (t === "watch") {
      if (/\bwatch\b/i.test(description)) return true;
    } else if (lower.includes(t)) {
      return true;
    }
  }
  return false;
}
