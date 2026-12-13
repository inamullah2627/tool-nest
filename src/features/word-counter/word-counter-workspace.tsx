"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/design/icon";
import { usePreferences } from "@/components/providers/app-providers";
import {
  analyzeText,
  formatDuration,
  getUtf8ByteLength,
  type KeywordStat,
  type TextAnalysis,
  validateTextInput,
  validateTextFile,
} from "@/lib/text/word-counter";
import type {
  WordCounterWorkerRequest,
  WordCounterWorkerResponse,
} from "@/workers/word-counter.worker";

const SAMPLE_TEXT =
  "Writing is rewriting. A first draft only needs to exist; the real work begins when you read it back, trim the extra words, and sharpen each sentence.\n\nGood editors count words not to limit ideas, but to protect the reader’s time. A short, clear paragraph often says more than a long one.\n\nTry pasting your own text here to see how the numbers change as you type.";

export function WordCounterWorkspace() {
  const { recordRecent } = usePreferences();
  const [text, setText] = useState("");
  const [analysisInput, setAnalysisInput] = useState("");
  const [analysis, setAnalysis] = useState<TextAnalysis>(() => analyzeText(""));
  const [keywords, setKeywords] = useState<KeywordStat[]>([]);
  const [excludeCommon, setExcludeCommon] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const recorded = useRef(false);
  const worker = useRef<Worker | null>(null);
  const requestId = useRef(0);
  const asyncOperationId = useRef(0);
  const notificationTimer = useRef<number | null>(null);
  const composing = useRef(false);
  const lastValidText = useRef("");

  useEffect(() => {
    if (text && !recorded.current) {
      recordRecent("word-counter");
      recorded.current = true;
    }
  }, [recordRecent, text]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  useEffect(() => {
    const instance = new Worker(
      new URL("../../workers/word-counter.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.current = instance;
    instance.onmessage = (event: MessageEvent<WordCounterWorkerResponse>) => {
      if (event.data.id !== requestId.current) return;
      setAnalysis(event.data.analysis);
      setKeywords(event.data.keywords);
      setAnalyzing(false);
    };
    instance.onerror = () => {
      setAnalyzing(false);
      setError(
        "Text analysis could not be completed. Shorten the text and try again.",
      );
    };
    return () => {
      requestId.current += 1;
      instance.terminate();
      worker.current = null;
    };
  }, []);
  useEffect(() => {
    const id = ++requestId.current;
    if (!analysisInput) return;
    worker.current?.postMessage({
      id,
      text: analysisInput,
      excludeCommon,
    } satisfies WordCounterWorkerRequest);
  }, [analysisInput, excludeCommon]);
  useEffect(
    () => () => {
      if (notificationTimer.current !== null)
        window.clearTimeout(notificationTimer.current);
    },
    [],
  );

  const notify = (next: string) => {
    if (notificationTimer.current !== null)
      window.clearTimeout(notificationTimer.current);
    setMessage(next);
    notificationTimer.current = window.setTimeout(() => {
      setMessage("");
      notificationTimer.current = null;
    }, 2400);
  };
  const replaceText = (next: string, invalidateAsync = true) => {
    const validationError = validateTextInput(next);
    if (validationError) {
      setError(validationError);
      setText(lastValidText.current);
      return false;
    }
    if (invalidateAsync) asyncOperationId.current += 1;
    setError("");
    setText(next);
    setAnalysisInput(next);
    lastValidText.current = next;
    setAnalyzing(Boolean(next));
    if (!next) {
      setAnalysis(analyzeText(""));
      setKeywords([]);
    }
    return true;
  };
  const paste = async () => {
    const operation = ++asyncOperationId.current;
    try {
      const next = await navigator.clipboard.readText();
      if (operation !== asyncOperationId.current) return;
      replaceText(next, false);
    } catch {
      if (operation !== asyncOperationId.current) return;
      notify(
        "Clipboard access is unavailable. Press Ctrl+V in the editor instead.",
      );
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      notify("Text copied to clipboard.");
    } catch {
      notify("Clipboard access is unavailable.");
    }
  };
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "spiffytool-text.txt";
    link.click();
    URL.revokeObjectURL(url);
  };
  const upload = async (file?: File) => {
    if (!file) return;
    const operation = ++asyncOperationId.current;
    const validationError = validateTextFile(file);
    if (validationError) return setError(validationError);
    try {
      const next = await file.text();
      if (operation !== asyncOperationId.current) return;
      if (!replaceText(next, false)) return;
      notify("Text file loaded.");
    } catch {
      if (operation !== asyncOperationId.current) return;
      setError("The selected file could not be read.");
    }
  };

  const cards = [
    ["Words", analysis.wordCount, "type"],
    ["Characters", analysis.characterCount, "hash"],
    ["Without Whitespace", analysis.characterCountNoWhitespace, "min"],
    ["Sentences", analysis.sentenceCount, "edit"],
    ["Paragraphs", analysis.paragraphCount, "list"],
    ["Reading Time", formatDuration(analysis.readingTimeSeconds), "clock"],
  ] as const;
  const details = [
    ["Speaking Time", formatDuration(analysis.speakingTimeSeconds)],
    [
      "Average Word Length",
      analysis.wordCount
        ? `${analysis.averageWordLength.toFixed(1)} characters`
        : "0",
    ],
    [
      "Average Sentence Length",
      analysis.sentenceCount
        ? `${analysis.averageSentenceLength.toFixed(1)} words`
        : "0",
    ],
    ["Unique Words", analysis.uniqueWordCount.toLocaleString()],
    ["Longest Word", analysis.longestWord || "—"],
    ["Line Count", analysis.lineCount.toLocaleString()],
  ];

  return (
    <section className="tool-workspace-section">
      <div className="wrap">
        <div className={`wsp word-workspace ${fullscreen ? "fs" : ""}`}>
          {error && (
            <div className="alert" role="alert">
              <Icon name="alert" size={18} />
              <span>{error}</span>
              <button
                className="ib sm"
                aria-label="Dismiss error"
                onClick={() => setError("")}
              >
                <Icon name="x" size={16} />
              </button>
            </div>
          )}
          <div className="wk text-editor-grid">
            <div className="wp">
              <div className="ph2">
                <div className="pt">
                  <b>Text Editor</b>
                </div>
                <div className="pa">
                  <Action label="Paste Text" icon="paste" onClick={paste} />
                  <Action
                    label="Upload TXT File"
                    icon="upload"
                    onClick={() => fileInput.current?.click()}
                  />
                  <Action
                    label="Load Sample"
                    icon="file"
                    onClick={() => replaceText(SAMPLE_TEXT)}
                  />
                  <Action
                    label="Copy Text"
                    icon="copy"
                    disabled={!text}
                    onClick={copy}
                  />
                  <Action
                    label="Download Text"
                    icon="download"
                    disabled={!text}
                    onClick={download}
                  />
                  <Action
                    label="Clear Text"
                    icon="trash"
                    disabled={!text}
                    onClick={() => replaceText("")}
                  />
                  <Action
                    label={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    icon={fullscreen ? "x" : "fullscreen"}
                    onClick={() => setFullscreen(!fullscreen)}
                  />
                </div>
              </div>
              <textarea
                className="wta"
                value={text}
                onChange={(event) => {
                  if (composing.current) setText(event.target.value);
                  else replaceText(event.target.value);
                }}
                onCompositionStart={() => {
                  composing.current = true;
                  lastValidText.current = analysisInput;
                }}
                onCompositionEnd={(event) => {
                  composing.current = false;
                  replaceText(event.currentTarget.value);
                }}
                onPaste={(event) => {
                  if (composing.current) return;
                  const start = event.currentTarget.selectionStart;
                  const end = event.currentTarget.selectionEnd;
                  const candidate =
                    text.slice(0, start) +
                    event.clipboardData.getData("text") +
                    text.slice(end);
                  const validationError = validateTextInput(candidate);
                  if (validationError) {
                    event.preventDefault();
                    setError(validationError);
                  }
                }}
                placeholder="Type or paste your text here to start counting..."
                aria-label="Text to analyze"
                spellCheck
              />
              <div className="sbar">
                <span className="live">Live counting</span>
                <span>
                  {analysis.characterCount.toLocaleString()} characters
                </span>
                <span>{analyzing ? "Analyzing…" : "Up to date"}</span>
              </div>
            </div>
            <div className="wst">
              {cards.map(([label, value, icon]) => (
                <div className="sc" key={label}>
                  <div className="lb2">
                    <span>{label}</span>
                    <Icon name={icon} size={16} />
                  </div>
                  <b>
                    {typeof value === "number" ? value.toLocaleString() : value}
                  </b>
                </div>
              ))}
            </div>
            <aside className="wp ap" aria-label="Text analysis">
              <div className="pt">
                <b>Text Analysis</b>
              </div>
              <div>
                {details.map(([label, value]) => (
                  <div className="ar" key={label}>
                    <span>{label}</span>
                    <b>{value}</b>
                  </div>
                ))}
              </div>
              <div>
                <b className="keyword-title">Keyword Frequency</b>
                <button
                  className="sw2"
                  role="switch"
                  aria-checked={excludeCommon}
                  onClick={() => {
                    if (analysisInput) setAnalyzing(true);
                    setExcludeCommon(!excludeCommon);
                  }}
                >
                  <i />
                  Exclude Common Words
                </button>
                <div className="keyword-list">
                  {!analysis.wordCount ? (
                    <p className="kn">Start typing to see keyword frequency.</p>
                  ) : !keywords.length ? (
                    <p className="kn">
                      No meaningful keywords found. Try including common words.
                    </p>
                  ) : (
                    keywords.map((keyword) => (
                      <div className="kr" key={keyword.word}>
                        <span className="kk">{keyword.word}</span>
                        <span className="kd">
                          {keyword.count}× · {keyword.density.toFixed(1)}%
                        </span>
                        <div className="kb">
                          <i
                            style={{
                              width: `${(keyword.count / keywords[0].count) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </aside>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept=".txt,text/plain"
            hidden
            onChange={(event) => {
              void upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
        <div className="priv">
          <Icon name="shieldCheck" size={20} />
          <span>
            Analysis happens only in your browser. Text is never uploaded or
            persisted. Typed, pasted and uploaded text is limited to 1 MiB
            (1,048,576 UTF-8 bytes). Current text:{" "}
            {getUtf8ByteLength(text).toLocaleString()} bytes.
          </span>
        </div>
      </div>
      {message && (
        <div className="toast on" role="status">
          <Icon name="check" size={16} />
          {message}
        </div>
      )}
    </section>
  );
}

function Action({
  label,
  icon,
  onClick,
  disabled,
}: {
  label: string;
  icon: Parameters<typeof Icon>[0]["name"];
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="ib sm"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon name={icon} size={17} />
    </button>
  );
}
