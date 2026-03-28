/** Normalize for comparison: lowercase, collapse spaces, strip punctuation noise. */
export function normalizeDescription(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Dice coefficient on bigrams — cheap fuzzy similarity in [0, 1]. */
export function diceSimilarity(a: string, b: string): number {
  const x = normalizeDescription(a);
  const y = normalizeDescription(b);
  if (!x.length || !y.length) return 0;
  if (x === y) return 1;

  const bigrams = (t: string) => {
    const out: string[] = [];
    for (let i = 0; i < t.length - 1; i++) out.push(t.slice(i, i + 2));
    return out;
  };

  const bx = bigrams(` ${x} `);
  const by = bigrams(` ${y} `);
  if (!bx.length || !by.length) return x === y ? 1 : 0;

  const counts = new Map<string, number>();
  for (const g of bx) counts.set(g, (counts.get(g) ?? 0) + 1);
  let inter = 0;
  for (const g of by) {
    const c = counts.get(g) ?? 0;
    if (c > 0) {
      inter++;
      counts.set(g, c - 1);
    }
  }
  return (2 * inter) / (bx.length + by.length);
}
