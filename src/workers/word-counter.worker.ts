import { analyzeText, getKeywordFrequency } from "@/lib/text/word-counter";

export interface WordCounterWorkerRequest {
  id: number;
  text: string;
  excludeCommon: boolean;
}

export interface WordCounterWorkerResponse {
  id: number;
  analysis: ReturnType<typeof analyzeText>;
  keywords: ReturnType<typeof getKeywordFrequency>;
}

self.onmessage = (event: MessageEvent<WordCounterWorkerRequest>) => {
  const { id, text, excludeCommon } = event.data;
  const analysis = analyzeText(text);
  self.postMessage({
    id,
    analysis,
    keywords: getKeywordFrequency(analysis.words, excludeCommon),
  } satisfies WordCounterWorkerResponse);
};
