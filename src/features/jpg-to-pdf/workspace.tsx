"use client";
import { useEffect, useRef, useState } from "react";
import { ImageDropZone } from "@/components/tools/image-workspace";
import { PdfWorkspacePanel } from "@/components/tools/pdf-workspace";
import { usePreferences } from "@/components/providers/app-providers";
import { MAX_IMAGE_FILES } from "@/lib/image/image-compressor";
import {
  assemblePdf,
  checkJpeg,
  defaults,
  options,
  type Settings,
} from "@/lib/pdf/jpg-to-pdf";
import { encode, thumbnail } from "./jpeg";
import { Icon } from "@/components/design/icon";
import "./workspace.css";

type Photo = { id: number; file: File; preview: string; rotation: number };
function size(bytes: number) {
  return bytes < 1048576
    ? Math.ceil(bytes / 1024) + " KB"
    : (bytes / 1048576).toFixed(1) + " MiB";
}
export function Workspace() {
  const [items, setItems] = useState<Photo[]>([]);
  const [settings, setSettings] = useState<Settings>(defaults);
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(0);
  const [result, setResult] = useState<{ url: string; size: number } | null>(
    null,
  );
  const operation = useRef<AbortController | null>(null);
  const next = useRef(0);
  const { recordRecent } = usePreferences();
  const busy = !!status;
  useEffect(() => () => operation.current?.abort(), []);
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );
  function change(list: Photo[]) {
    setItems(list);
    setResult(null);
    setErrors([]);
  }
  function reset() {
    change([]);
    setSettings(defaults);
  }
  async function run(task: (signal: AbortSignal) => Promise<void>) {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setErrors([]);
    setDone(0);
    try {
      await task(controller.signal);
    } catch {
      if (!controller.signal.aborted)
        setErrors([
          "Could not create the PDF. Try smaller photos or fewer pages. Your selection is still here.",
        ]);
    } finally {
      operation.current = null;
      setStatus("");
    }
  }
  function add(files: File[]) {
    if (!files.length) return;
    void run(async (signal) => {
      const list = [...items],
        warnings: string[] = [];
      for (const [i, file] of files.entries()) {
        if (list.length >= MAX_IMAGE_FILES) {
          warnings.push(
            "Only 20 images fit in one PDF. Remaining files were skipped.",
          );
          break;
        }
        setStatus("Checking image " + (i + 1) + " of " + files.length);
        try {
          await checkJpeg(file);
          const preview = await thumbnail(file);
          if (preview === "data:,")
            throw Error("Unable to preview this image.");
          list.push({ file, preview, rotation: 0, id: next.current++ });
        } catch (e) {
          warnings.push(
            file.name +
              " — " +
              (e instanceof Error && !(e instanceof DOMException)
                ? e.message
                : "Unable to decode this JPEG."),
          );
        }
        signal.throwIfAborted();
      }
      if (list.length !== items.length) change(list);
      setErrors(warnings);
    });
  }
  function move(from: number, to: number) {
    if (busy || from < 0 || to < 0 || to >= items.length || from === to) return;
    const list = [...items];
    list.splice(to, 0, ...list.splice(from, 1));
    change(list);
  }
  function convert() {
    void run(async (signal) => {
      setStatus("Creating PDF");
      const bytes = await assemblePdf(
        items,
        settings,
        encode,
        (n) => {
          setDone(n);
          if (n === items.length) setStatus("Saving PDF");
        },
        signal,
      );
      signal.throwIfAborted();
      const blob = new Blob([new Uint8Array(bytes)], {
        type: "application/pdf",
      });
      setResult({ url: URL.createObjectURL(blob), size: blob.size });
      recordRecent("jpg-to-pdf");
    });
  }
  const auto = settings["Page size"] === "Fit to image";

  const converting = busy && !status.startsWith("Checking");
  return (
    <section className="tool-section pdf-merger-section">
      <div className="wrap">
        <div className="pdf-workspace jpg-workspace">
          <PdfWorkspacePanel
            icon="file"
            actions={
              items.length > 0 && (
                <button className="btn sm" disabled={busy} onClick={reset}>
                  Clear all
                </button>
              )
            }
            title={items.length ? "Images in your PDF" : "Add JPG images"}
          >
            {!!items.length && (
              <p className="pdf-order-help">
                Drag to reorder or use the arrows. Each number shows the page in
                your PDF.
              </p>
            )}
            {!!errors.length && (
              <div className="pdf-errors" role="alert">
                {errors.map((error, i) => (
                  <p key={i}>{error}</p>
                ))}
              </div>
            )}
            {busy && !converting && <p role="status">{status}</p>}
            <div className="pdf-doc-list">
              {items.map((item, i) => (
                <div
                  className="jpg-row"
                  key={item.id}
                  draggable={!busy}
                  onDragStart={(e) =>
                    e.dataTransfer.setData(
                      "application/x-spiffy-photo",
                      String(item.id),
                    )
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    move(
                      items.findIndex(
                        (x) =>
                          String(x.id) ===
                          e.dataTransfer.getData("application/x-spiffy-photo"),
                      ),
                      i,
                    );
                  }}
                >
                  <span
                    className="pdf-doc-index"
                    aria-label={"Page " + (i + 1)}
                  >
                    {i + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element -- Local thumbnail data stays in the browser. */}
                  <img
                    draggable={false}
                    alt=""
                    src={item.preview}
                    style={{
                      transform: "rotate(" + item.rotation + "deg)",
                    }}
                  />
                  <div className="pdf-doc-main">
                    <strong title={item.file.name}>{item.file.name}</strong>
                    <span>
                      {size(item.file.size)} · {item.rotation}°
                    </span>
                  </div>
                  <div className="jpg-actions">
                    <button
                      className="ib"
                      disabled={busy || !i}
                      aria-label={"Move page " + (i + 1) + " up"}
                      onClick={() => move(i, i - 1)}
                    >
                      ↑
                    </button>
                    <button
                      className="ib"
                      disabled={busy || i === items.length - 1}
                      aria-label={"Move page " + (i + 1) + " down"}
                      onClick={() => move(i, i + 1)}
                    >
                      ↓
                    </button>
                    <button
                      className="btn sm"
                      disabled={busy}
                      onClick={() =>
                        change(
                          items.map((x) =>
                            x === item
                              ? {
                                  ...x,
                                  rotation: (x.rotation + 90) % 360,
                                }
                              : x,
                          ),
                        )
                      }
                    >
                      Rotate
                    </button>
                    <button
                      className="btn sm"
                      disabled={busy}
                      onClick={() => change(items.filter((x) => x !== item))}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <ImageDropZone
              jpegOnly
              disabled={busy}
              active={false}
              compact={!!items.length}
              count={items.length}
              onFiles={add}
            />
            {!items.length && !busy && (
              <p className="pdf-hint">
                No images yet. Add JPG files to build your PDF.
              </p>
            )}
          </PdfWorkspacePanel>
          <aside>
            <div className="pdf-config-card">
              <h2>PDF settings</h2>
              {(Object.keys(options) as (keyof Settings)[]).map((key) => {
                if (auto && key === "Image fit") return null;
                if (key === "Orientation")
                  return (
                    <div key={key} className="jpg-orientation">
                      <b>Orientation</b>
                      <div role="group" aria-label="Orientation">
                        {options.Orientation.map((value) => (
                          <button
                            className="btn"
                            key={value}
                            aria-pressed={
                              !auto && settings.Orientation === value
                            }
                            disabled={busy || auto}
                            onClick={() => {
                              setSettings({ ...settings, Orientation: value });
                              setResult(null);
                            }}
                          >
                            {value}
                          </button>
                        ))}
                      </div>
                      {auto && <small>Each page follows its image.</small>}
                    </div>
                  );
                return (
                  <label key={key}>
                    {key}
                    <select
                      value={settings[key]}
                      disabled={busy}
                      onChange={(e) => {
                        setSettings({ ...settings, [key]: e.target.value });
                        setResult(null);
                      }}
                    >
                      {options[key].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                    {key === "Image fit" && (
                      <small>
                        {settings[key] === "Fill and crop"
                          ? "Edges may be cropped to fill the page."
                          : "The entire photo stays visible."}
                      </small>
                    )}
                  </label>
                );
              })}
            </div>
            <div className="pdf-config-card jpg-convert">
              {result ? (
                <>
                  <h2 role="status">Your PDF is ready</h2>
                  <div className="pdf-summary">
                    <div>
                      <span>Pages</span>
                      <strong>{items.length}</strong>
                    </div>
                    <div>
                      <span>PDF size</span>
                      <strong>{size(result.size)}</strong>
                    </div>
                  </div>
                  <a className="btn pr" href={result.url} download="images.pdf">
                    <Icon name="download" size={16} />
                    Download PDF
                  </a>
                  <button className="btn" disabled={busy} onClick={reset}>
                    Convert another set
                  </button>
                  <button
                    className="btn"
                    disabled={busy}
                    onClick={() => {
                      setResult(null);
                      document
                        .querySelector<HTMLSelectElement>(
                          ".jpg-workspace select",
                        )
                        ?.focus();
                    }}
                  >
                    Edit and convert again
                  </button>
                </>
              ) : converting ? (
                <>
                  <h2>Converting</h2>
                  <div className="pdf-progress" role="status">
                    {status} &middot; {done}/{items.length}
                    <progress
                      aria-label="Pages converted"
                      value={done}
                      max={items.length}
                    />
                  </div>
                  <button
                    className="btn"
                    onClick={() => operation.current?.abort()}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <h2>Convert</h2>
                  <small>
                    {items.length} {items.length === 1 ? "page" : "pages"}{" "}
                    &middot; {settings["Page size"]}{" "}
                    {!auto && settings.Orientation}
                  </small>
                  <button
                    className="btn pr"
                    disabled={busy || !items.length}
                    onClick={convert}
                  >
                    <Icon name="layers" size={16} />
                    Convert to PDF
                  </button>
                  {!items.length && (
                    <small>Add at least one JPG to continue.</small>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
