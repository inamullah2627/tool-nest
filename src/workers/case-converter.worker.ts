import {
  convertCase,
  getTextCounts,
  type CaseMode,
} from "@/lib/text/case-converter";

export interface CaseConverterWorkerRequest {
  id: number;
  text: string;
  mode: CaseMode;
  preserveLineBreaks: boolean;
}

export interface CaseConverterWorkerResponse {
  id: number;
  output: string;
  inputCounts: ReturnType<typeof getTextCounts>;
  outputCounts: ReturnType<typeof getTextCounts>;
}

self.onmessage = (event: MessageEvent<CaseConverterWorkerRequest>) => {
  const { id, text, mode, preserveLineBreaks } = event.data;
  const output = convertCase(text, mode, preserveLineBreaks);
  self.postMessage({
    id,
    output,
    inputCounts: getTextCounts(text),
    outputCounts: getTextCounts(output),
  } satisfies CaseConverterWorkerResponse);
};
