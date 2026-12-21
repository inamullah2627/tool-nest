"use client";
import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  PdfDropZone,
  PdfWorkspacePanel,
} from "@/components/tools/pdf-workspace";
import {
  RenderedPage,
  usePreviewDocument,
} from "@/components/tools/pdf-renderer";
import { usePreferences } from "@/components/providers/app-providers";
import {
  maxPages,
  pageFilename,
  resolutions,
  validateSource,
} from "@/lib/pdf/pdf-to-jpg";
import { safePdfFilename } from "@/lib/pdf/pdf-merger";
import { renderJpeg } from "./render";
import "../jpg-to-pdf/workspace.css";
import "./workspace.css";

type Output = {
  number: number;
  name: string;
  blob: Blob;
  width: number;
  height: number;
};
function Result({ item }: { item: Output }) {
  const link = useRef<HTMLAnchorElement>(null),
    image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(item.blob);
    if (link.current) link.current.href = url;
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [item]);
  return (
    <div className="pj-tile">
      {/* eslint-disable-next-line @next/next/no-img-element -- Browser-generated JPEG preview. */}
      <img alt={"Page " + item.number} loading="lazy" ref={image} />
      <strong>{item.name}</strong>
      <small>
        {item.width} × {item.height} px · {Math.ceil(item.blob.size / 1024)} KB
      </small>
      <a ref={link} download={item.name} className="btn sm">
        Download JPG
      </a>
    </div>
  );
}

export function Workspace() {
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const loaded = usePreviewDocument(file);
  const pdf = loaded?.document;
  const invalid = loaded?.locked
    ? "This PDF is password protected. Choose an unlocked copy."
    : loaded?.error
      ? "Unable to read this PDF. Choose a valid PDF."
      : pdf && pdf.numPages > maxPages
        ? "Choose a PDF with 200 pages or fewer."
        : "";
  function choose(files: File[]) {
    if (!files.length) return;
    const issue =
      files.length !== 1
        ? "Choose one PDF at a time."
        : validateSource(files[0]);
    setError(issue || "");
    if (!issue) setFile(files[0]);
  }
  function clear() {
    setFile(undefined);
    setError("");
  }
  return (
    <section className="tool-section pdf-merger-section">
      <div className="wrap">
        {(error || invalid) && (
          <p className="pdf-error" role="alert">
            {error || invalid}
          </p>
        )}
        <Converter
          key={pdf && !invalid ? pdf.loadingTask.docId : "empty"}
          pdf={invalid ? undefined : pdf}
          file={file}
          loading={!!file && !loaded}
          choose={choose}
          clear={clear}
        />
      </div>
    </section>
  );
}

function Converter({
  pdf,
  file,
  loading,
  choose,
  clear,
}: {
  pdf?: PDFDocumentProxy;
  file?: File;
  loading: boolean;
  choose: (files: File[]) => void;
  clear: () => void;
}) {
  const { recordRecent } = usePreferences();
  const count = pdf?.numPages ?? 0;
  const pages = Array.from({ length: count }, (_, i) => i + 1);
  const [selected, setSelected] = useState(() => new Set(pages));
  const [dpi, setDpi] = useState(150),
    [quality, setQuality] = useState(90);
  const [start, setStart] = useState(0);
  const [results, setResults] = useState<Output[]>([]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(0);
  const active = useRef<AbortController | null>(null);
  const busy = !!status || loading;

  const zipUrl = useRef("");
  useEffect(
    () => () => {
      active.current?.abort();
      URL.revokeObjectURL(zipUrl.current);
    },
    [],
  );
  function edit() {
    setResults([]);
    setMessage("");
    setStart(0);
    URL.revokeObjectURL(zipUrl.current);
    zipUrl.current = "";
  }
  async function convert() {
    if (!pdf || !file || active.current || !selected.size) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setDone(0);
    setStatus("Converting pages");
    setMessage("");
    const images: Output[] = [],
      failed: number[] = [];
    let total = 0;
    try {
      for (const number of pages.filter((n) => selected.has(n))) {
        signal.throwIfAborted();
        try {
          const image = await renderJpeg(pdf, number, dpi, quality, signal);
          signal.throwIfAborted();
          if (total + image.blob.size > 150 * 1024 * 1024) {
            setMessage(
              "The 150 MiB output limit was reached. Convert remaining pages in a smaller batch.",
            );
            break;
          }
          total += image.blob.size;
          images.push({
            ...image,
            number,
            name: pageFilename(file.name, number),
          });
        } catch {
          signal.throwIfAborted();
          failed.push(number);
        }
        setDone(images.length + failed.length);
      }
      if (failed.length)
        setMessage(
          "Could not convert pages " +
            failed.join(", ") +
            ". Try a lower resolution or fewer pages.",
        );
      if (images.length) {
        setResults(images);
        setStart(0);
        recordRecent("pdf-to-jpg");
      }
    } catch {
      setMessage("Conversion cancelled. Your page selection is unchanged.");
    } finally {
      active.current = null;
      setStatus("");
    }
  }
  async function zip() {
    if (!file || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setStatus("Preparing ZIP");
    try {
      if (!zipUrl.current) {
        const { zipSync } = await import("fflate");
        const files: Record<string, Uint8Array> = {};
        for (const item of results) {
          controller.signal.throwIfAborted();
          files[item.name] = new Uint8Array(await item.blob.arrayBuffer());
        }
        controller.signal.throwIfAborted();
        const archive = zipSync(files, { level: 0 });
        zipUrl.current = URL.createObjectURL(
          new Blob([new Uint8Array(archive)], { type: "application/zip" }),
        );
      }
      const a = document.createElement("a");
      a.href = zipUrl.current;
      a.download = safePdfFilename(file.name).slice(0, -4) + "-pages.zip";
      a.click();
    } catch {
      setMessage("ZIP unavailable. Download the individual images instead.");
    } finally {
      active.current = null;
      setStatus("");
    }
  }
  const ready = results.length > 0;
  const length = ready ? results.length : count;
  const batch = 12;
  return (
    <div className="pdf-workspace jpg-workspace pj-workspace">
      <PdfWorkspacePanel
        icon={ready ? "check" : "file"}
        title={
          ready ? "Your JPG images" : pdf ? "Select PDF pages" : "Upload a PDF"
        }
        actions={
          file && (
            <button className="btn sm" disabled={!!status} onClick={clear}>
              Remove
            </button>
          )
        }
      >
        {!pdf ? (
          <>
            <PdfDropZone single disabled={busy} onFiles={choose} />
            {loading && <p role="status">Opening PDF…</p>}
          </>
        ) : (
          <>
            <div className="pj-file">
              <strong>{file?.name}</strong>
              <small>
                {count} {count === 1 ? "page" : "pages"} ·{" "}
                {Math.ceil((file?.size ?? 0) / 1024)} KB
              </small>
            </div>
            {!ready && (
              <div className="pj-controls">
                <button
                  className="btn sm"
                  disabled={busy}
                  onClick={() => setSelected(new Set(pages))}
                >
                  Select all
                </button>
                <button
                  className="btn sm"
                  disabled={busy}
                  onClick={() => setSelected(new Set())}
                >
                  Deselect all
                </button>
                <small aria-live="polite">
                  {selected.size} of {count} pages selected
                </small>
              </div>
            )}
            <div className="pj-grid">
              {ready
                ? results
                    .slice(start, start + batch)
                    .map((item) => <Result key={item.number} item={item} />)
                : pages.slice(start, start + batch).map((n) => (
                    <label key={n} className="pj-tile">
                      <input
                        type="checkbox"
                        disabled={busy}
                        checked={selected.has(n)}
                        onChange={() => {
                          const next = new Set(selected);
                          if (next.has(n)) next.delete(n);
                          else next.add(n);
                          setSelected(next);
                        }}
                      />
                      <RenderedPage document={pdf} number={n} scale={1} />
                      Page {n}
                    </label>
                  ))}
            </div>
            {length > batch && (
              <div className="pj-controls">
                <button
                  className="btn sm"
                  disabled={busy || !start}
                  onClick={() => setStart(start - batch)}
                >
                  Previous
                </button>
                {start + 1}–{Math.min(start + batch, length)} of {length}
                <button
                  className="btn sm"
                  disabled={busy || start + batch >= length}
                  onClick={() => setStart(start + batch)}
                >
                  Next
                </button>
              </div>
            )}
            <label className="btn sm pj-replace">
              Choose another PDF
              <input
                type="file"
                accept="application/pdf,.pdf"
                disabled={busy}
                onChange={(e) => {
                  choose(Array.from(e.target.files ?? []));
                  e.target.value = "";
                }}
              />
            </label>
          </>
        )}
      </PdfWorkspacePanel>
      <aside>
        <div className="pdf-config-card">
          <h2>JPG settings</h2>
          <div className="jpg-orientation">
            <b>Resolution</b>
            <div role="group" aria-label="Resolution">
              {resolutions.map((value) => (
                <button
                  key={value}
                  className="btn"
                  aria-pressed={dpi === value}
                  disabled={busy || ready}
                  onClick={() => setDpi(value)}
                >
                  {value} DPI
                </button>
              ))}
            </div>
            <small>
              {dpi === 300
                ? "Print resolution uses more memory. Try fewer pages on mobile."
                : dpi === 150
                  ? "For everyday use and readable documents."
                  : "For quick sharing and smaller images."}
            </small>
          </div>
          <label>
            JPEG quality · {quality}%
            <input
              type="range"
              min="50"
              max="100"
              value={quality}
              disabled={busy || ready}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
            <small>
              Higher quality keeps more detail and usually produces larger
              files. Transparent areas become white.
            </small>
          </label>
        </div>
        <div className="pdf-config-card jpg-convert">
          <h2>{ready ? "Download images" : "Convert"}</h2>
          {message && (
            <p role="alert" className="pdf-error">
              {message}
            </p>
          )}
          {status ? (
            <div role="status" className="pdf-progress">
              {status}
              {!ready && (
                <>
                  {" "}
                  · {done}/{selected.size}
                  <progress
                    aria-label="Converted pages"
                    value={done}
                    max={selected.size}
                  />
                  <button
                    className="btn"
                    onClick={() => active.current?.abort()}
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          ) : ready ? (
            <>
              <small role="status">
                {results.length} of {selected.size} selected pages converted
              </small>
              <button className="btn pr" onClick={zip}>
                Download all as ZIP
              </button>
              <button className="btn" onClick={edit}>
                Change settings and convert again
              </button>
              <button className="btn" onClick={clear}>
                Convert another PDF
              </button>
            </>
          ) : (
            <>
              <small>
                {selected.size} selected · {dpi} DPI · {quality}% quality
              </small>
              <button
                className="btn pr"
                disabled={busy || !selected.size}
                onClick={convert}
              >
                Convert selected pages
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
