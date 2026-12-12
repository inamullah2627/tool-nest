"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/design/icon";
import { usePreferences } from "@/components/providers/app-providers";
import { PdfDropZone } from "@/components/tools/pdf-workspace";
import {
  MAX_PDF_BATCH_BYTES,
  MAX_PDF_FILES,
  MAX_PDF_PAGES,
  MAX_PDF_DOCUMENT_PAGES,
  MAX_PDF_RANGE_LENGTH,
  inspectPdf,
  mergePdfDocuments,
  safePdfFilename,
  selectedPages,
  validatePdfFile,
  type PageMode,
  type PdfMetadata,
} from "@/lib/pdf/pdf-merger";
import { PdfPreview, PdfThumbnail } from "./pdf-preview";

type Item = {
  id: string;
  filename: string;
  size: number;
  bytes: ArrayBuffer;
  pages: number;
  mode: PageMode;
  range: string;
  rotation: number;
  open: boolean;
};
type Result = {
  url: string;
  blob: Blob;
  pages: number;
  docs: number;
  inputSize: number;
};
type Sort = "custom" | "az" | "za" | "sa" | "sd" | "pa" | "pd";
type Preview = {
  source: ArrayBuffer | Blob;
  name: string;
  rotation?: number;
  id?: string;
  opener: HTMLButtonElement;
};
type Intake = { generation: number; pending: number; tail: Promise<void> };
type MergeOperation = {
  id: number;
  revision: number;
  controller: AbortController;
};

function fsz(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KiB";
  return (bytes / 1048576).toFixed(2) + " MiB";
}

export function PdfMergerWorkspace() {
  const { recordRecent } = usePreferences();
  const [items, setItems] = useState<Item[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [intakeCount, setIntakeCount] = useState(0);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result>();
  const [preview, setPreview] = useState<Preview>();
  const [name, setName] = useState("merged-document.pdf");
  const [meta, setMeta] = useState<PdfMetadata>({});
  const [metaOpen, setMetaOpen] = useState(false);
  const [sort, setSort] = useState<Sort>("custom");
  const rows = useRef<Item[]>([]);
  const settings = useRef<PdfMetadata>({});
  const intake = useRef<Intake>({
    generation: 0,
    pending: 0,
    tail: Promise.resolve(),
  });
  const active = useRef<MergeOperation>(undefined);
  const revision = useRef(0);
  const serial = useRef(0);
  const output = useRef<Result>(undefined);
  const drag = useRef<string>(undefined);
  const moreInput = useRef<HTMLInputElement>(null);

  const bytes = items.reduce((sum, item) => sum + item.size, 0);
  const originalPages = items.reduce((sum, item) => sum + item.pages, 0);
  const selections = useMemo(
    () =>
      new Map(
        items.map((item) => [
          item.id,
          selectedPages({ mode: item.mode, range: item.range }, item.pages),
        ]),
      ),
    [items],
  );
  const pages = [...selections.values()].reduce(
    (sum, selection) => sum + selection.pages.length,
    0,
  );
  const invalid = [...selections.values()].some(
    (selection) => !!selection.error,
  );

  useEffect(
    () => () => {
      intake.current = {
        generation: intake.current.generation + 1,
        pending: 0,
        tail: Promise.resolve(),
      };
      revision.current++;
      active.current?.controller.abort();
      active.current = undefined;
      if (output.current) URL.revokeObjectURL(output.current.url);
      output.current = undefined;
    },
    [],
  );

  const invalidate = () => {
    revision.current++;
    active.current?.controller.abort();
    active.current = undefined;
    setBusy(false);
    setMessage("");
    if (output.current) URL.revokeObjectURL(output.current.url);
    output.current = undefined;
    setResult(undefined);
    setPreview((current) => (current?.id ? current : undefined));
  };

  const commit = (next: Item[]) => {
    rows.current = next;
    setItems(next);
  };

  const change = (update: (current: Item[]) => Item[]) => {
    invalidate();
    setSort("custom");
    commit(update(rows.current));
  };

  const updateItem = (id: string, patch: Partial<Item>) => {
    change((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
    setPreview((current) =>
      current?.id === id && patch.rotation !== undefined
        ? { ...current, rotation: patch.rotation }
        : current,
    );
  };

  const add = (files: File[]) => {
    if (!files.length) return;
    invalidate();
    setErrors([]);
    setIntakeCount((count) => count + 1);
    const session = intake.current;
    session.pending++;
    const owns = () => intake.current.generation === session.generation;
    session.tail = session.tail.then(async () => {
      const problems: string[] = [];
      try {
        for (const file of files) {
          if (!owns()) return;
          if (rows.current.length >= MAX_PDF_FILES) {
            problems.push("Only 20 PDFs can be added.");
            break;
          }
          const basic = validatePdfFile(file);
          if (basic) {
            problems.push(file.name + ": " + basic);
            continue;
          }
          try {
            const batchBytes = () =>
              rows.current.reduce((sum, item) => sum + item.size, 0);
            if (batchBytes() + file.size > MAX_PDF_BATCH_BYTES)
              throw new Error("The batch would exceed 100 MiB.");
            const data = await file.arrayBuffer();
            if (!owns()) return;
            if (
              new TextDecoder("latin1").decode(
                new Uint8Array(data, 0, Math.min(5, data.byteLength)),
              ) !== "%PDF-"
            )
              throw new Error("This file does not have a PDF signature.");
            let count: number;
            try {
              count = await inspectPdf(data);
            } catch (error) {
              const text = error instanceof Error ? error.message : "";
              throw new Error(
                /encrypt|password/i.test(text)
                  ? "Password-protected or encrypted PDFs are not supported."
                  : text === "The PDF contains no pages."
                    ? text
                    : "The PDF is corrupted or unsupported.",
              );
            }
            if (!owns()) return;
            if (count > MAX_PDF_DOCUMENT_PAGES)
              throw new Error("The document exceeds 1,000 original pages.");
            const batchPages = rows.current.reduce(
              (sum, item) => sum + item.pages,
              0,
            );
            if (batchPages + count > MAX_PDF_PAGES)
              throw new Error("The batch would exceed 3,000 original pages.");
            // This serial queue is the only writer that can increase the admission budget.
            invalidate();
            commit([
              ...rows.current,
              {
                id: crypto.randomUUID(),
                filename: file.name,
                size: file.size,
                bytes: data,
                pages: count,
                mode: "all",
                range: "",
                rotation: 0,
                open: false,
              },
            ]);
            setSort("custom");
          } catch (error) {
            if (!owns()) return;
            problems.push(
              file.name +
                ": " +
                (error instanceof Error
                  ? error.message
                  : "The PDF could not be read."),
            );
          }
        }
        if (owns() && problems.length)
          setErrors((current) => [...current, ...problems]);
      } finally {
        if (owns()) {
          session.pending--;
          setIntakeCount(session.pending);
        }
      }
    });
  };

  const move = (from: number, to: number) => {
    if (from < 0 || to < 0 || to >= rows.current.length || from === to) return;
    change((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const applySort = (value: Sort) => {
    setSort(value);
    if (value === "custom") return;
    invalidate();
    const direction = ["za", "sd", "pd"].includes(value) ? -1 : 1;
    commit(
      [...rows.current].sort(
        (a, b) =>
          direction *
          (value === "az" || value === "za"
            ? a.filename.localeCompare(b.filename)
            : value === "sa" || value === "sd"
              ? a.size - b.size
              : a.pages - b.pages),
      ),
    );
  };

  const merge = async () => {
    if (active.current || intake.current.pending || rows.current.length < 2)
      return;
    const snapshot = rows.current.map((item) => ({
      id: item.id,
      bytes: item.bytes,
      pageCount: item.pages,
      rotation: item.rotation,
      size: item.size,
      selection: selectedPages(
        { mode: item.mode, range: item.range },
        item.pages,
      ),
    }));
    if (snapshot.some((item) => item.selection.error)) return;
    const metadata = { ...settings.current };
    invalidate();
    const operation: MergeOperation = {
      id: ++serial.current,
      revision: revision.current,
      controller: new AbortController(),
    };
    active.current = operation;
    const owns = () =>
      active.current?.id === operation.id &&
      revision.current === operation.revision;
    setErrors([]);
    setBusy(true);
    setMessage("Copying selected PDF pages…");
    try {
      const merged = await mergePdfDocuments(
        snapshot.map((item) => ({
          bytes: item.bytes,
          pageCount: item.pageCount,
          rotation: item.rotation,
          pages: item.selection.pages,
        })),
        metadata,
        operation.controller.signal,
      );
      if (!owns()) return;
      const next = {
        url: URL.createObjectURL(merged.blob),
        blob: merged.blob,
        pages: merged.pageCount,
        docs: snapshot.length,
        inputSize: snapshot.reduce((sum, item) => sum + item.size, 0),
      };
      output.current = next;
      setResult(next);
      setMessage("Merged PDF ready to download.");
      recordRecent("pdf-merger");
    } catch (error) {
      if (owns()) {
        setMessage("");
        setErrors([
          error instanceof Error
            ? error.message
            : "The PDFs could not be merged.",
        ]);
      }
    } finally {
      if (owns()) {
        active.current = undefined;
        setBusy(false);
      }
    }
  };

  const reset = () => {
    if (
      (rows.current.length || output.current || intake.current.pending) &&
      !confirm("Remove all documents and reset the PDF Merger?")
    )
      return;
    intake.current = {
      generation: intake.current.generation + 1,
      pending: 0,
      tail: Promise.resolve(),
    };
    invalidate();
    commit([]);
    drag.current = undefined;
    setPreview(undefined);
    setIntakeCount(0);
    setErrors([]);
    setName("merged-document.pdf");
    settings.current = {};
    setMeta({});
    setMetaOpen(false);
    setSort("custom");
  };

  const download = () => {
    if (!output.current) return;
    const link = document.createElement("a");
    link.href = output.current.url;
    link.download = safePdfFilename(name);
    link.click();
  };

  const saving = result ? result.inputSize - result.blob.size : 0;

  if (!items.length)
    return (
      <section
        className="tool-section pdf-merger-section"
        aria-label="PDF Merger workspace"
      >
        <div className="wrap">
          <div className="pdf-initial">
            <PdfDropZone onFiles={add} />
            {intakeCount > 0 && (
              <>
                <p role="status">Checking PDF files…</p>
                <button className="btn" onClick={reset}>
                  Reset
                </button>
              </>
            )}
          </div>
          {errors.map((e, index) => (
            <p className="pdf-error" role="alert" key={index}>
              {e}
            </p>
          ))}
          <div className="pdf-privacy">
            <Icon name="shieldCheck" size={19} />
            <div>
              <strong>Your documents stay private</strong>
              <span>
                Inspection, preview, and merging run in this browser tab.
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  return (
    <section
      className="tool-section pdf-merger-section"
      aria-label="PDF Merger workspace"
    >
      <div className="wrap pdf-shell">
        {errors.length > 0 && (
          <div className="pdf-errors" role="alert">
            {errors.map((e, index) => (
              <p key={index}>{e}</p>
            ))}
            <button
              className="ib"
              aria-label="Dismiss errors"
              onClick={() => setErrors([])}
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        )}
        <div className="pdf-file-head">
          <div>
            <h2>Selected PDF Files</h2>
            <p>
              {items.length} files · {originalPages} original pages · {pages}{" "}
              selected pages · {fsz(bytes)}
            </p>
          </div>
          <div className="pdf-head-actions">
            <label>
              Sort
              <select
                value={sort}
                onChange={(e) => applySort(e.target.value as Sort)}
              >
                <option value="custom">Custom Order</option>
                <option value="az">Filename A–Z</option>
                <option value="za">Filename Z–A</option>
                <option value="sa">File Size: Smallest First</option>
                <option value="sd">File Size: Largest First</option>
                <option value="pa">Page Count: Lowest First</option>
                <option value="pd">Page Count: Highest First</option>
              </select>
            </label>
            <button
              className="btn"
              onClick={() => change((v) => [...v].reverse())}
            >
              <Icon name="repeat" size={15} />
              Reverse Order
            </button>
            <button className="btn" onClick={() => moreInput.current?.click()}>
              <Icon name="plus" size={15} />
              Add More PDFs
            </button>
            <button className="btn" onClick={reset}>
              <Icon name="trash" size={15} />
              Remove All
            </button>
          </div>
        </div>
        <p className="pdf-order-help">
          Documents appear in the merged PDF in the order shown below. Drag the
          handle, use the move buttons, or press Alt + Arrow keys.
        </p>
        <div className="pdf-doc-list">
          {items.map((x, i) => {
            const sel = selections.get(x.id)!;
            const errorId = "pdf-selection-error-" + x.id;
            const rangeId = "pdf-range-" + x.id;
            return (
              <article
                className="pdf-doc"
                key={x.id}
                draggable
                onDragStart={(e) => {
                  drag.current = x.id;
                  e.dataTransfer.setData("text/plain", x.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragEnd={() => {
                  drag.current = undefined;
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const from = rows.current.findIndex(
                    (y) => y.id === drag.current,
                  );
                  if (from >= 0) move(from, i);
                  drag.current = undefined;
                }}
              >
                <button
                  className="pdf-grip"
                  aria-label={`Reorder ${x.filename}`}
                  onKeyDown={(e) => {
                    if (e.altKey && ["ArrowUp", "ArrowDown"].includes(e.key)) {
                      e.preventDefault();
                      move(i, i + (e.key === "ArrowUp" ? -1 : 1));
                    }
                  }}
                >
                  ⠿
                </button>
                <span className="pdf-doc-index">{i + 1}</span>
                <PdfThumbnail bytes={x.bytes} pages={x.pages} />
                <div className="pdf-doc-main">
                  <strong title={x.filename}>{x.filename}</strong>
                  <span>
                    {fsz(x.size)} · {x.pages} pages · {sel.pages.length}{" "}
                    selected {x.rotation ? `· rotated ${x.rotation}°` : ""}{" "}
                    <b className="pdf-ready">Ready</b>
                  </span>
                </div>
                <div className="pdf-doc-actions">
                  <button
                    className="ib"
                    title="Preview"
                    aria-label={"Preview " + x.filename}
                    onClick={(e) =>
                      setPreview({
                        source: x.bytes,
                        name: x.filename,
                        rotation: x.rotation,
                        id: x.id,
                        opener: e.currentTarget,
                      })
                    }
                  >
                    <Icon name="eye" size={16} />
                  </button>
                  <button
                    className="ib"
                    title="Rotate left"
                    onClick={() =>
                      updateItem(x.id, { rotation: (x.rotation + 270) % 360 })
                    }
                  >
                    ↶
                  </button>
                  <button
                    className="ib"
                    title="Rotate right"
                    onClick={() =>
                      updateItem(x.id, { rotation: (x.rotation + 90) % 360 })
                    }
                  >
                    ↷
                  </button>
                  {x.rotation !== 0 && (
                    <button
                      className="ib"
                      title="Reset rotation"
                      onClick={() => updateItem(x.id, { rotation: 0 })}
                    >
                      <Icon name="refresh" size={16} />
                    </button>
                  )}
                  <button
                    className="ib"
                    title="Page selection"
                    aria-expanded={x.open}
                    onClick={() =>
                      commit(
                        rows.current.map((y) =>
                          y.id === x.id ? { ...y, open: !y.open } : y,
                        ),
                      )
                    }
                  >
                    <Icon name="list" size={16} />
                  </button>
                  <button
                    className="ib"
                    title="Move first"
                    disabled={!i}
                    onClick={() => move(i, 0)}
                  >
                    ⇈
                  </button>
                  <button
                    className="ib"
                    title="Move up"
                    disabled={!i}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    className="ib"
                    title="Move down"
                    disabled={i === items.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  <button
                    className="ib"
                    title="Move last"
                    disabled={i === items.length - 1}
                    onClick={() => move(i, items.length - 1)}
                  >
                    ⇊
                  </button>
                  <button
                    className="ib danger"
                    title="Remove"
                    aria-label={"Remove " + x.filename}
                    onClick={() => {
                      change((v) => v.filter((y) => y.id !== x.id));
                      setPreview((current) =>
                        current?.id === x.id ? undefined : current,
                      );
                    }}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
                {x.open && (
                  <div className="pdf-page-select">
                    <div
                      className="pdf-page-modes"
                      role="group"
                      aria-label={"Pages for " + x.filename}
                      aria-describedby={sel.error ? errorId : undefined}
                    >
                      {(
                        [
                          ["all", "All Pages"],
                          ["range", "Custom Page Range"],
                          ["odd", "Odd Pages"],
                          ["even", "Even Pages"],
                        ] as [PageMode, string][]
                      ).map(([m, l]) => (
                        <button
                          key={m}
                          aria-pressed={x.mode === m}
                          aria-describedby={
                            x.mode === m && sel.error ? errorId : undefined
                          }
                          onClick={() => updateItem(x.id, { mode: m })}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                    {x.mode === "range" && (
                      <div>
                        <label htmlFor={rangeId}>Page range</label>
                        <input
                          id={rangeId}
                          value={x.range}
                          placeholder="1-5, 8, 10-12"
                          maxLength={MAX_PDF_RANGE_LENGTH}
                          aria-invalid={!!sel.error}
                          aria-describedby={sel.error ? errorId : undefined}
                          onChange={(e) =>
                            updateItem(x.id, { range: e.target.value })
                          }
                        />
                      </div>
                    )}
                    {sel.error && (
                      <p className="pdf-range-error" id={errorId} role="status">
                        <Icon name="alert" size={14} />
                        {sel.error}
                      </p>
                    )}
                    <p>
                      Original: {x.pages} pages · Selected: {sel.pages.length}{" "}
                      pages. Custom ranges follow the order entered. Repeated
                      page numbers are included once.
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
        <div className="pdf-add">
          <PdfDropZone compact onFiles={add} inputRef={moreInput} />
        </div>
        <div className="pdf-config-grid">
          <section className="pdf-config-card">
            <h2>Merge Settings</h2>
            <label>
              Output Filename
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Page Size
              <select disabled>
                <option>Preserve Original Page Sizes</option>
              </select>
              <small>
                Pages are copied without stretching, cropping or rasterizing.
                Original dimensions and orientation are kept.
              </small>
            </label>
            <button
              className="pdf-accordion"
              onClick={() => setMetaOpen((v) => !v)}
              aria-expanded={metaOpen}
            >
              Document Metadata (optional)
              <Icon name="chev" size={18} />
            </button>
            {metaOpen && (
              <div className="pdf-meta">
                {(["title", "author", "subject", "keywords"] as const).map(
                  (k) => (
                    <label key={k}>
                      {k[0].toUpperCase() + k.slice(1)}
                      <input
                        value={meta[k] ?? ""}
                        placeholder={
                          k === "keywords" ? "comma, separated" : undefined
                        }
                        onChange={(e) => {
                          invalidate();
                          settings.current = {
                            ...settings.current,
                            [k]: e.target.value,
                          };
                          setMeta(settings.current);
                        }}
                      />
                    </label>
                  ),
                )}
              </div>
            )}
            <div className="pdf-info">
              <Icon name="info" size={16} />
              Digital signatures, forms, bookmarks, attachments and other
              document-level features may not be preserved.
            </div>
          </section>
          <section className="pdf-config-card">
            <h2>Merge Summary</h2>
            <div className="pdf-summary">
              <div>
                <span>Total PDF Files</span>
                <strong>{items.length}</strong>
              </div>
              <div>
                <span>Total Selected Pages</span>
                <strong>{pages}</strong>
              </div>
              <div>
                <span>Combined Original Size</span>
                <strong>{fsz(bytes)}</strong>
              </div>
              <div>
                <span>Output Filename</span>
                <strong>{safePdfFilename(name)}</strong>
              </div>
            </div>
            <h3>Document Order</h3>
            <ol className="pdf-order">
              {items.map((x) => (
                <li key={x.id}>
                  <span>{x.filename}</span>
                  <b>{selections.get(x.id)?.pages.length} pages</b>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <p className="pdf-status" role="status">
          {intakeCount > 0 ? "Checking PDF files…" : message}
        </p>
        {busy ? (
          <div className="pdf-process">
            <progress aria-label="Merging PDFs" />
            <button
              className="btn"
              onClick={() => {
                invalidate();
                setMessage("Merge canceled.");
              }}
            >
              Cancel Processing
            </button>
          </div>
        ) : (
          <div className="pdf-main-actions">
            <button
              className="btn primary"
              disabled={items.length < 2 || invalid || intakeCount > 0}
              onClick={merge}
            >
              <Icon name="layers" size={17} />
              Merge PDFs
            </button>
            <button className="btn" onClick={() => moreInput.current?.click()}>
              <Icon name="plus" size={16} />
              Add More PDFs
            </button>
            <button className="btn" onClick={reset}>
              <Icon name="refresh" size={16} />
              Reset
            </button>
            {items.length < 2 && (
              <span>Add at least two valid PDF documents.</span>
            )}
          </div>
        )}
        {result && (
          <section className="pdf-complete" aria-label="Merged PDF result">
            <header>
              <strong>
                <Icon name="check" size={18} />
                Your PDFs Have Been Merged
              </strong>
              <span>
                <Icon name="check" size={14} />
                Ready to download
              </span>
            </header>
            <div className="pdf-complete-body">
              <div className="pdf-result-file">
                <Icon name="file" size={30} />
                <div>
                  <strong>{safePdfFilename(name)}</strong>
                  <span>
                    {result.docs} documents · {result.pages} pages
                  </span>
                </div>
              </div>
              <div className="pdf-result-stats">
                <div>
                  <span>Original Size</span>
                  <b>{fsz(result.inputSize)}</b>
                </div>
                <div>
                  <span>Merged Size</span>
                  <b>{fsz(result.blob.size)}</b>
                </div>
                <div>
                  <span>Size Difference</span>
                  <b>
                    {saving === 0
                      ? fsz(0)
                      : saving > 0
                        ? `−${fsz(saving)}`
                        : `+${fsz(Math.abs(saving))}`}
                  </b>
                </div>
              </div>
              <div className="pdf-result-actions">
                <p className="muted">
                  Merged PDFs can retain links and other document content. Review the file in a trusted PDF viewer before following links or sharing it.
                </p>
                <button className="btn primary" onClick={download}>
                  <Icon name="download" size={16} />
                  Download Merged PDF
                </button>
                <button
                  className="btn"
                  onClick={(e) =>
                    setPreview({
                      source: result.blob,
                      name: safePdfFilename(name),
                      opener: e.currentTarget,
                    })
                  }
                >
                  <Icon name="eye" size={16} />
                  Preview Merged PDF
                </button>
                <button className="btn" onClick={merge}>
                  <Icon name="refresh" size={16} />
                  Merge Again
                </button>
                <button className="btn" onClick={reset}>
                  Start New Merge
                </button>
              </div>
            </div>
          </section>
        )}
        {preview && (
          <PdfPreview
            source={preview.source}
            opener={preview.opener}
            name={preview.name}
            rotation={preview.rotation}
            onClose={() => setPreview(undefined)}
          />
        )}
      </div>
    </section>
  );
}
