"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { usePreferences } from "@/components/providers/app-providers";
import {
  CASE_MODES,
  convertCase,
  getTextCounts,
  type CaseMode,
} from "@/lib/text/case-converter";
import {
  getUtf8ByteLength,
  MAX_TEXT_INPUT_BYTES,
  validateTextFile,
  validateTextInput,
} from "@/lib/text/word-counter";
import type {
  CaseConverterWorkerRequest,
  CaseConverterWorkerResponse,
} from "@/workers/case-converter.worker";

const SAMPLE_TEXT =
  "welcome to SpiffyTool! this is a free online case converter. easily transform your text into different letter cases for writing, coding and everyday tasks.";
const EMPTY_COUNTS = { words: 0, characters: 0, lines: 0 };
const WORKER_THRESHOLD_BYTES = 100_000;
const MODE_NOTES: Partial<Record<CaseMode | "developer", string>> = {
  sentence:
    "Sentence case capitalizes the first letter after sentence-ending punctuation. Proper nouns are not detected, so review names manually.",
  title:
    "Title Case capitalizes the first and last word and keeps common minor words such as ‘and’, ‘of’ and ‘the’ lowercase. Style guides differ.",
  capitalized:
    "Capitalized Case capitalizes every word, including minor words such as ‘and’ and ‘of’.",
  developer:
    "Developer cases turn each line into one identifier. Separators and punctuation are removed, and existing camelCase or acronym boundaries are split.",
};

export function CaseConverterWorkspace() {
  const { recordRecent } = usePreferences();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [inputCounts, setInputCounts] = useState(EMPTY_COUNTS);
  const [outputCounts, setOutputCounts] = useState(EMPTY_COUNTS);
  const [processing, setProcessing] = useState(false);
  const [mode, setMode] = useState<CaseMode>("upper");
  const [preserveLineBreaks, setPreserveLineBreaks] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const recorded = useRef(false);
  const operationVersion = useRef(0);
  const mounted = useRef(true);
  const notificationTimer = useRef<number | null>(null);
  const worker = useRef<Worker | null>(null);
  const requestId = useRef(0);
  const definition = CASE_MODES.find((item) => item.id === mode)!;
  const note =
    MODE_NOTES[definition.group === "developer" ? "developer" : mode];

  useEffect(() => {
    if (input && !recorded.current) {
      recordRecent("case-converter");
      recorded.current = true;
    }
  }, [input, recordRecent]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  useEffect(() => {
    const instance = new Worker(
      new URL("../../workers/case-converter.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.current = instance;
    instance.onmessage = (
      event: MessageEvent<CaseConverterWorkerResponse>,
    ) => {
      if (!mounted.current || event.data.id !== requestId.current) return;
      setOutput(event.data.output);
      setInputCounts(event.data.inputCounts);
      setOutputCounts(event.data.outputCounts);
      setProcessing(false);
    };
    instance.onerror = () => {
      if (!mounted.current) return;
      setOutput("");
      setInputCounts(EMPTY_COUNTS);
      setOutputCounts(EMPTY_COUNTS);
      setProcessing(false);
      setError("Text conversion could not be completed. Try a shorter input.");
    };
    return () => {
      requestId.current += 1;
      instance.terminate();
      worker.current = null;
    };
  }, []);
  useEffect(() => {
    const id = ++requestId.current;
    if (!input) {
      queueMicrotask(() => {
        if (!mounted.current || id !== requestId.current) return;
        setOutput("");
        setInputCounts(EMPTY_COUNTS);
        setOutputCounts(EMPTY_COUNTS);
        setProcessing(false);
      });
      return;
    }
    if (getUtf8ByteLength(input) <= WORKER_THRESHOLD_BYTES) {
      queueMicrotask(() => {
        if (!mounted.current || id !== requestId.current) return;
        const nextOutput = convertCase(input, mode, preserveLineBreaks);
        if (!mounted.current || id !== requestId.current) return;
        setOutput(nextOutput);
        setInputCounts(getTextCounts(input));
        setOutputCounts(getTextCounts(nextOutput));
        setProcessing(false);
      });
      return;
    }
    worker.current?.postMessage({
      id,
      text: input,
      mode,
      preserveLineBreaks,
    } satisfies CaseConverterWorkerRequest);
  }, [input, mode, preserveLineBreaks]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      operationVersion.current += 1;
      requestId.current += 1;
      if (notificationTimer.current !== null)
        window.clearTimeout(notificationTimer.current);
    };
  }, []);

  const notify = (text: string) => {
    if (notificationTimer.current !== null)
      window.clearTimeout(notificationTimer.current);
    setMessage(text);
    notificationTimer.current = window.setTimeout(() => {
      if (mounted.current) setMessage("");
      notificationTimer.current = null;
    }, 2400);
  };
  const replaceInput = (text: string, invalidatePending = true) => {
    if (invalidatePending) operationVersion.current += 1;
    const validationError = validateTextInput(text);
    if (validationError) {
      setError(validationError);
      return false;
    }
    requestId.current += 1;
    setProcessing(Boolean(text));
    setError("");
    setInput(text);
    return true;
  };
  const paste = async () => {
    const request = ++operationVersion.current;
    try {
      const text = await navigator.clipboard.readText();
      if (!mounted.current || request !== operationVersion.current) return;
      replaceInput(text, false);
    } catch {
      if (!mounted.current || request !== operationVersion.current) return;
      setError(
        "Clipboard access is unavailable. Press Ctrl+V in the original text editor instead.",
      );
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      if (!mounted.current) return;
      notify("Converted text copied to clipboard.");
    } catch {
      if (!mounted.current) return;
      setError(
        "Clipboard access is unavailable. Select the converted text and press Ctrl+C.",
      );
    }
  };
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([output], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "converted-text.txt";
    link.click();
    URL.revokeObjectURL(url);
    notify("converted-text.txt downloaded.");
  };
  const upload = async (file?: File) => {
    if (!file) return;
    const request = ++operationVersion.current;
    const validationError = validateTextFile(file);
    if (validationError) return setError(validationError);
    try {
      const text = await file.text();
      if (!mounted.current || request !== operationVersion.current) return;
      if (getUtf8ByteLength(text) > MAX_TEXT_INPUT_BYTES) {
        setError(
          "Decoded text exceeds the 1 MiB (1,048,576 UTF-8 bytes) limit.",
        );
        return;
      }
      if (replaceInput(text, false)) notify("Text file loaded.");
    } catch {
      if (!mounted.current || request !== operationVersion.current) return;
      setError("The selected file could not be read.");
    }
  };
  const selectMode = (nextMode: CaseMode) => {
    requestId.current += 1;
    setProcessing(Boolean(input));
    setMode(nextMode);
  };
  const reset = () => {
    setMode("upper");
    setPreserveLineBreaks(true);
    replaceInput("");
  };

  return (
    <section className="tool-workspace-section case-workspace">
      <div className="wrap">
        <div
          className={`wsp cc-w ${fullscreen ? "fs" : ""}`}
          aria-busy={processing}
        >
          {error && (
            <div className="alert" role="alert">
              <Icon name="alert" size={18} />
              <span>
                {error}
              </span>
              {error && (
                <button
                  className="ib sm"
                  aria-label="Dismiss error"
                  onClick={() => setError("")}
                >
                  <Icon name="x" size={16} />
                </button>
              )}
            </div>
          )}
          <div className="ph2 cc-head">
            <div className="pt">
              <b>Choose Text Case</b>
            </div>
            <div className="pa">
              <button
                className="btn compact"
                disabled={!output || processing}
                onClick={() => replaceInput(output)}
              >
                <Icon name="repeat" size={15} /> Use Output as Input
              </button>
              <button className="btn compact" onClick={reset}>
                <Icon name="rotate" size={15} /> Reset
              </button>
            </div>
          </div>
          <ModeGroup
            title="Standard Text Cases"
            group="standard"
            selected={mode}
            onSelect={selectMode}
          />
          <ModeGroup
            title="Developer Cases"
            subtitle="Identifier-style text"
            group="developer"
            selected={mode}
            onSelect={selectMode}
          />
          {(definition.group === "standard" || note) && (
            <div className="cst">
              {definition.group === "standard" && (
                <button
                  className="sw2"
                  role="switch"
                  aria-checked={preserveLineBreaks}
                  onClick={() => {
                    requestId.current += 1;
                    setProcessing(Boolean(input));
                    setPreserveLineBreaks(!preserveLineBreaks);
                  }}
                >
                  <i /> Preserve Line Breaks
                </button>
              )}
              {note && (
                <p>
                  <Icon name="info" size={16} />
                  <span>{note}</span>
                </p>
              )}
            </div>
          )}
          <div className="wk">
            <EditorPanel
              title="Original Text"
              value={input}
              counts={inputCounts}
              actions={
                <>
                  <Action label="Paste" icon="paste" onClick={paste} />
                  <Action
                    label="Upload TXT File"
                    icon="upload"
                    onClick={() => fileInput.current?.click()}
                  />
                  <Action
                    label="Load Sample"
                    icon="file"
                    onClick={() => replaceInput(SAMPLE_TEXT)}
                  />
                  <Action
                    label="Clear"
                    icon="trash"
                    disabled={!input}
                    onClick={() => replaceInput("")}
                  />
                  <Action
                    label={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    icon={fullscreen ? "x" : "fullscreen"}
                    onClick={() => setFullscreen(!fullscreen)}
                  />
                </>
              }
              onChange={replaceInput}
              placeholder="Type or paste your text here..."
              label="Original text"
            />
            <EditorPanel
              title="Converted Text"
              tag={processing ? "Processing…" : definition.label}
              value={output}
              counts={outputCounts}
              actions={
                <>
                  <Action
                    label="Copy"
                    icon="copy"
                    disabled={!output || processing}
                    onClick={copy}
                  />
                  <Action
                    label="Download TXT"
                    icon="download"
                    disabled={!output || processing}
                    onClick={download}
                  />
                  <Action
                    label={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    icon={fullscreen ? "x" : "fullscreen"}
                    onClick={() => setFullscreen(!fullscreen)}
                  />
                </>
              }
              readOnly
              placeholder="Your converted text will appear here..."
              label="Converted text"
            />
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
            Your text is processed directly in your browser and is never
            uploaded or persisted. TXT files are limited to 1 MiB.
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

function ModeGroup({
  title,
  subtitle,
  group,
  selected,
  onSelect,
}: {
  title: string;
  subtitle?: string;
  group: "standard" | "developer";
  selected: CaseMode;
  onSelect: (mode: CaseMode) => void;
}) {
  const modes = CASE_MODES.filter((item) => item.group === group);
  return (
    <div className="cgs">
      <div className="cgh">
        {title}
        {subtitle && <small>{subtitle}</small>}
      </div>
      <div
        className={`cog ${group === "standard" ? "c7" : "c5"}`}
        role="radiogroup"
        aria-label={title}
      >
        {modes.map((item) => (
          <button
            key={item.id}
            className="cob"
            role="radio"
            aria-checked={selected === item.id}
            tabIndex={
              selected === item.id ||
              (!modes.some((mode) => mode.id === selected) && item === modes[0])
                ? 0
                : -1
            }
            onClick={() => onSelect(item.id)}
            onKeyDown={(event) => {
              if (!/^Arrow(Left|Right|Up|Down)$/u.test(event.key)) return;
              event.preventDefault();
              const index = modes.findIndex(
                (candidate) => candidate.id === item.id,
              );
              const delta = /Right|Down/u.test(event.key) ? 1 : -1;
              const next = modes[(index + delta + modes.length) % modes.length];
              onSelect(next.id);
              (
                event.currentTarget.parentElement?.querySelector(
                  `[data-mode="${next.id}"]`,
                ) as HTMLButtonElement | null
              )?.focus();
            }}
            data-mode={item.id}
          >
            <b>{item.label}</b>
            <span>{item.example}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function EditorPanel({
  title,
  tag,
  value,
  counts,
  actions,
  onChange,
  readOnly,
  placeholder,
  label,
}: {
  title: string;
  tag?: string;
  value: string;
  counts: ReturnType<typeof getTextCounts>;
  actions: React.ReactNode;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  placeholder: string;
  label: string;
}) {
  return (
    <div className="wp">
      <div className="ph2">
        <div className="pt">
          <b>{title}</b>
          {tag && <span className="tag2">{tag}</span>}
        </div>
        <div className="pa">{actions}</div>
      </div>
      <textarea
        className="wta"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        readOnly={readOnly}
        spellCheck={false}
      />
      <div className="sbar">
        <span>
          {counts.words.toLocaleString()}{" "}
          {counts.words === 1 ? "word" : "words"}
        </span>
        <span>
          {counts.characters.toLocaleString()}{" "}
          {counts.characters === 1 ? "character" : "characters"}
        </span>
        <span>
          {counts.lines.toLocaleString()}{" "}
          {counts.lines === 1 ? "line" : "lines"}
        </span>
      </div>
    </div>
  );
}

function Action({
  label,
  icon,
  onClick,
  disabled,
}: {
  label: string;
  icon: IconName;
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
