import { PLAYBOOKS, type Playbook } from "@/lib/knowledge/playbooks";
import { cosineSimilarity, TfidfVectorizer } from "./tfidf";

export interface PlaybookHit {
  playbook: Playbook;
  score: number;
}

let playbookVectorizer: TfidfVectorizer | null = null;
let playbookVectors: Float64Array[] = [];

function ensurePlaybookIndex(): void {
  if (playbookVectorizer) return;
  const docs = PLAYBOOKS.map((playbook) =>
    [
      playbook.title,
      playbook.title,
      playbook.description,
      playbook.typicalAsk,
      playbook.keywords.join(" "),
      playbook.keywords.join(" "),
      playbook.examplePhrases.join(" "),
    ].join(" "),
  );
  playbookVectorizer = new TfidfVectorizer().fit(docs);
  playbookVectors = docs.map((doc) => playbookVectorizer!.transform(doc));
}

export function retrievePlaybooks(text: string, topK = 3): PlaybookHit[] {
  ensurePlaybookIndex();
  const query = playbookVectorizer!.transform(text);
  const hits = PLAYBOOKS.map((playbook, index) => ({
    playbook,
    score: cosineSimilarity(query, playbookVectors[index]),
  }));
  return hits.sort((a, b) => b.score - a.score).slice(0, topK);
}
