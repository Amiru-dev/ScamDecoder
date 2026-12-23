import { TRAINING_DATA } from "@/lib/data/training";
import type { LabeledMessage } from "@/lib/data/types";
import { TfidfVectorizer } from "./tfidf";

/**
 * Binary logistic regression trained with full-batch gradient descent on
 * TF-IDF features. Small enough to train at startup in a few milliseconds,
 * deterministic, and fully inspectable.
 */
export class LogisticRegression {
  private vectorizer = new TfidfVectorizer();
  private weights: Float64Array = new Float64Array(0);
  private bias = 0;
  private trained = false;

  train(documents: string[], labels: number[], options?: { epochs?: number; learningRate?: number; l2?: number }): this {
    const epochs = options?.epochs ?? 650;
    const learningRate = options?.learningRate ?? 0.55;
    const l2 = options?.l2 ?? 0.002;

    this.vectorizer.fit(documents);
    const features = documents.map((doc) => this.vectorizer.transform(doc));
    const n = documents.length;
    const d = this.vectorizer.size;
    const weights = new Float64Array(d);
    let bias = 0;

    const positives = labels.reduce((sum, label) => sum + label, 0);
    const negatives = n - positives;
    const positiveWeight = positives > 0 ? n / (2 * positives) : 1;
    const negativeWeight = negatives > 0 ? n / (2 * negatives) : 1;
    const sampleWeights = labels.map((label) => (label === 1 ? positiveWeight : negativeWeight));

    for (let epoch = 0; epoch < epochs; epoch += 1) {
      const gradW = new Float64Array(d);
      let gradB = 0;

      for (let i = 0; i < n; i += 1) {
        const x = features[i];
        let z = bias;
        for (let j = 0; j < d; j += 1) {
          if (x[j] !== 0) z += weights[j] * x[j];
        }
        const p = sigmoid(z);
        const error = (p - labels[i]) * sampleWeights[i];
        for (let j = 0; j < d; j += 1) {
          if (x[j] !== 0) gradW[j] += error * x[j];
        }
        gradB += error;
      }

      const scale = learningRate / n;
      for (let j = 0; j < d; j += 1) {
        // L2 regularization on weights, not on the bias.
        weights[j] -= scale * (gradW[j] + l2 * n * weights[j]);
      }
      bias -= scale * gradB;
    }

    this.weights = weights;
    this.bias = bias;
    this.trained = true;
    return this;
  }

  predictProbability(text: string): number {
    if (!this.trained) throw new Error("LogisticRegression must be trained first");
    const x = this.vectorizer.transform(text);
    let z = this.bias;
    for (let j = 0; j < x.length; j += 1) {
      if (x[j] !== 0) z += this.weights[j] * x[j];
    }
    return sigmoid(z);
  }
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const e = Math.exp(-z);
    return 1 / (1 + e);
  }
  const e = Math.exp(z);
  return e / (1 + e);
}

let cached: LogisticRegression | null = null;

export function trainScamClassifier(data: LabeledMessage[] = TRAINING_DATA): LogisticRegression {
  const model = new LogisticRegression();
  model.train(
    data.map((item) => item.text),
    data.map((item) => (item.label === "scam" ? 1 : 0)),
  );
  return model;
}

export function getScamClassifier(): LogisticRegression {
  if (!cached) {
    cached = trainScamClassifier();
  }
  return cached;
}
