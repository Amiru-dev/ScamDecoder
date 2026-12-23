export type MessageLabel = "scam" | "legit";

export interface LabeledMessage {
  id: string;
  text: string;
  label: MessageLabel;
  category?: string;
}

export interface EvaluationCase extends LabeledMessage {
  /** One-line note used in the evaluation report for hard negatives. */
  note?: string;
}
