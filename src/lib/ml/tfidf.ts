/**
 * Small, dependency-free TF-IDF vectorizer with word unigrams + bigrams.
 * Numbers and URLs are normalized so the model generalizes past specific
 * OTPs, amounts, and domains.
 */

export function normalizeText(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

export function tokenize(text: string): string[] {
  const cleaned = normalizeText(text)
    .replace(/https?:\/\/[^\s]+/g, " urltoken ")
    .replace(/\bwww\.[^\s]+/g, " urltoken ")
    .replace(/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/g, " upitoken ")
    .replace(/\d+/g, " numtoken ");

  const words = (cleaned.match(/[\p{L}]+/gu) ?? []).filter(
    (word) => word.length >= 2 && word !== "numtoken" && word !== "urltoken" && word !== "upitoken",
  );

  const features: string[] = [];
  for (let i = 0; i < words.length; i += 1) {
    features.push(words[i]);
    if (i < words.length - 1) {
      features.push(`${words[i]}_${words[i + 1]}`);
    }
  }
  return features;
}

export class TfidfVectorizer {
  private vocab = new Map<string, number>();
  private idf: number[] = [];
  private fitted = false;

  fit(documents: string[]): this {
    const df = new Map<string, number>();
    for (const doc of documents) {
      const unique = new Set(tokenize(doc));
      for (const term of unique) {
        df.set(term, (df.get(term) ?? 0) + 1);
      }
    }

    this.vocab = new Map();
    this.idf = [];
    let index = 0;
    for (const [term, count] of df) {
      this.vocab.set(term, index);
      // Smooth IDF, always positive.
      this.idf.push(Math.log((1 + documents.length) / (1 + count)) + 1);
      index += 1;
    }
    this.fitted = true;
    return this;
  }

  transform(text: string): Float64Array {
    if (!this.fitted) {
      throw new Error("TfidfVectorizer must be fitted before transform()");
    }
    const vector = new Float64Array(this.vocab.size);
    const counts = new Map<number, number>();

    for (const token of tokenize(text)) {
      const idx = this.vocab.get(token);
      if (idx !== undefined) {
        counts.set(idx, (counts.get(idx) ?? 0) + 1);
      }
    }

    let norm = 0;
    for (const [idx, count] of counts) {
      const tf = 1 + Math.log(count);
      const value = tf * this.idf[idx];
      vector[idx] = value;
      norm += value * value;
    }

    if (norm > 0) {
      const inv = 1 / Math.sqrt(norm);
      for (let i = 0; i < vector.length; i += 1) {
        vector[i] *= inv;
      }
    }
    return vector;
  }

  get size(): number {
    return this.vocab.size;
  }
}

export function cosineSimilarity(a: Float64Array, b: Float64Array): number {
  let dot = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    dot += a[i] * b[i];
  }
  return dot;
}
