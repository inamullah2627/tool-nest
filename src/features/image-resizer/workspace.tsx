"use client";
import { useState, useRef, useEffect } from "react";
import {
  ImageDropZone,
  ImageWorkspacePanel as Panel,
} from "@/components/tools/image-workspace";
import { usePreferences } from "@/components/providers/app-providers";
import { Icon } from "@/components/design/icon";
import { MAX_IMAGE_FILES } from "@/lib/image/image-compressor";
import { createImageZip } from "@/lib/image/image-zip";
import {
  initial,
  dimensions,
  batchLimit,
  type Settings,
} from "@/lib/image/image-resizer";
import { readImage, resize, memory, type Item, type Output } from "./process";
import "./resize.css";

const uploadLimits =
  "Up to 20 images per batch · 20 MiB per image · 100 MiB total batch";

function Preview({ blob, alt }: { blob: Blob; alt: string }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    image.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={image} alt={alt} />;
}
function download({ blob, name }: Pick<Output, "blob" | "name">) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
const label = ({ width, height }: { width: number; height: number }) =>
  width + " × " + height;
export function Workspace() {
  const [items, setItems] = useState<Item[]>([]);
  const [selected, select] = useState(0);
  const [s, set] = useState(initial({ width: 0, height: 0 }));
  const [progress, report] = useState("");
  const [errors, fail] = useState<string[]>([]);
  const [summary, announce] = useState("");
  const running = useRef(false);
  const { recordRecent } = usePreferences();
  const current = items[selected];
  const targets = items.map((i) => dimensions(i, s));
  const target = targets[selected];
  const outputs = items.flatMap((i) => (i.result ? [i.result] : []));
  const busy = !!progress;
  function edit(patch: Partial<Settings>) {
    set({ ...s, ...patch });
    announce("");
    fail([]);
    if (outputs.length)
      setItems(items.map((i) => ({ ...i, result: undefined })));
  }
  function remove(index?: number) {
    const next = items.filter((_, i) => index !== undefined && i !== index);
    setItems(next);
    select(0);
    fail([]);
    announce("");
  }
  async function run(task: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    fail([]);
    announce("");
    try {
      await task();
    } catch {
      fail([memory + " You can also download existing results individually."]);
    } finally {
      running.current = false;
      report("");
    }
  }
  function add(files: File[]) {
    return run(async () => {
      const next = [...items],
        issues: string[] = [];
      let total = items.reduce((sum, i) => sum + i.file.size, 0);
      for (const [index, file] of files.entries()) {
        report("Reading " + (index + 1) + " of " + files.length + "…");
        try {
          if (next.length >= MAX_IMAGE_FILES)
            throw Error("Up to 20 images per batch.");
          if (total + file.size > batchLimit)
            throw Error("The total batch size cannot exceed 100 MiB.");
          next.push(await readImage(file));
          total += file.size;
        } catch (e) {
          issues.push(
            file.name + " — " +
              (e instanceof Error ? e.message.replace("20 MB", "20 MiB") : memory),
          );
        }
      }
      if (!items.length && next.length) set(initial(next[0]));
      setItems(next);
      fail(issues);
    });
  }
  function apply() {
    return run(async () => {
      const next: Item[] = [],
        issues: string[] = [];
      for (const [index, item] of items.entries()) {
        report("Resizing " + (index + 1) + " of " + items.length + "…");
        try {
          next.push({ ...item, result: await resize(item, targets[index]!) });
        } catch (e) {
          next.push({ ...item, result: undefined });
          issues.push(
            item.file.name +
              " — " +
              (e instanceof Error && e.message.includes("original format")
                ? e.message
                : memory),
          );
        }
      }
      setItems(next);
      fail(issues);
      const count = next.length - issues.length;
      announce(count + " of " + next.length + " resized.");
      if (count) {
        select(next.findIndex((i) => i.result));
        recordRecent("image-resizer");
      }
    });
  }
  return (
    <section className="tool-section image-compressor-section">
      <div className="wrap resizer">
        <ImageDropZone
          action="resizing"
          limitText={`${uploadLimits}. Your images stay on your device.`}
          compact={!!current}
          active={false}
          disabled={busy}
          count={items.length}
          onFiles={add}
        />
        <small>
          {uploadLimits} · 50 MP and 16,384 px per side for input and output
        </small>
        <div role="status">{progress || summary}</div>
        {errors.length > 0 && (
          <div role="alert" className="image-notice">
            <div>
              {errors.map((e, i) => (
                <p key={i}>{e}</p>
              ))}
            </div>
          </div>
        )}
        {current && (
          <div className="resize-grid" inert={busy}>
            <Panel
              title="Resize settings"
              action={
                <button className="btn" onClick={() => edit(initial(current))}>
                  Reset settings
                </button>
              }
            >
              <div className="resize-row">
                {(["pixels", "percentage"] as const).map((mode) => (
                  <button
                    className="btn"
                    key={mode}
                    aria-pressed={s.mode === mode}
                    onClick={() => edit({ mode })}
                  >
                    {mode === "pixels" ? "Pixels" : "Percentage"}
                  </button>
                ))}
              </div>
              {s.mode === "pixels" ? (
                <>
                  <div className="resize-pair">
                    {(["width", "height"] as const).map((axis) => (
                      <label key={axis}>
                        {axis === "width" ? "Width" : "Height"} (px)
                        <input
                          type="number"
                          min="1"
                          max="16384"
                          value={
                            s.locked && axis !== s.axis
                              ? (target?.[axis] ?? "")
                              : s[axis]
                          }
                          onChange={(e) =>
                            edit({ axis, [axis]: e.target.value })
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      checked={s.locked}
                      onChange={(e) =>
                        edit({
                          locked: e.target.checked,
                          ...(target
                            ? {
                                width: String(target.width),
                                height: String(target.height),
                              }
                            : {}),
                        })
                      }
                    />{" "}
                    Lock aspect ratio
                  </label>
                  <div className="resize-row">
                    {[1920, 1080].map((w) => (
                      <button
                        className="btn"
                        key={w}
                        onClick={() =>
                          edit({
                            width: String(w),
                            height: "1080",
                            locked: false,
                            axis: "width",
                          })
                        }
                      >
                        {w} × 1080
                      </button>
                    ))}
                  </div>
                  <small>
                    {s.locked
                      ? "Each image keeps its proportions using the last side you edited. Exact presets unlock the ratio."
                      : "Exact dimensions can stretch images with different proportions."}
                  </small>
                </>
              ) : (
                <>
                  <label>
                    Scale (%)
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={s.percent}
                      onChange={(e) => edit({ percent: e.target.value })}
                    />
                  </label>
                  <div className="resize-row">
                    {[25, 50, 75, 100, 125, 150].map((p) => (
                      <button
                        className="btn"
                        key={p}
                        aria-pressed={Number(s.percent) === p}
                        onClick={() => edit({ percent: String(p) })}
                      >
                        {p}%
                      </button>
                    ))}
                  </div>
                </>
              )}
              {targets.includes(null) && (
                <p role="alert">
                  Invalid dimensions. Each result needs whole pixels from 1 to
                  16,384 per side, up to 50 MP.
                </p>
              )}
              <button
                className="btn primary"
                disabled={busy || targets.includes(null)}
                onClick={apply}
              >
                <Icon name="maximize" size={16} />
                Apply resize
              </button>
            </Panel>
            <div className="image-settings-column">
              <Panel title="Preview">
                <div className="resize-pair">
                  <figure>
                    <Preview
                      blob={current.thumbnail}
                      alt={"Before resizing " + current.file.name}
                    />
                    <figcaption>Before · {label(current)}</figcaption>
                  </figure>
                  <figure>
                    {current.result ? (
                      <Preview
                        blob={current.result.blob}
                        alt={"After resizing " + current.file.name}
                      />
                    ) : (
                      <div className="resize-placeholder">
                        {target
                          ? "Apply resize to preview"
                          : "Check dimensions"}
                      </div>
                    )}
                    <figcaption>
                      {current.result ? "After" : "Target"} ·{" "}
                      {target ? label(target) : "Invalid"}
                    </figcaption>
                  </figure>
                </div>
                {outputs.length > 0 && (
                  <div className="resize-row">
                    {outputs.length > 1 && (
                      <button
                        className="btn primary"
                        onClick={() =>
                          run(async () => {
                            report("Preparing ZIP…");
                            download({
                              blob: await createImageZip(outputs),
                              name: "resized-images.zip",
                            });
                          })
                        }
                      >
                        Download all (ZIP)
                      </button>
                    )}
                    <button className="btn" onClick={() => remove()}>
                      Resize another set
                    </button>
                  </div>
                )}
              </Panel>
              <Panel
                title={"Images (" + items.length + ")"}
                action={
                  <button className="btn" onClick={() => remove()}>
                    Clear all
                  </button>
                }
              >
                {items.map((item, i) => (
                  <div className="resize-row" key={i}>
                    <button
                      className="resize-file"
                      aria-pressed={selected === i}
                      onClick={() => select(i)}
                    >
                      <Preview blob={item.thumbnail} alt="" />
                      <span>
                        <b>{item.file.name}</b>
                        <br />
                        {(item.file.size / 1024).toFixed(1)} KiB · {label(item)}{" "}
                        → {targets[i] ? label(targets[i]!) : "Invalid"}
                      </span>
                    </button>
                    {item.result && (
                      <button
                        className="btn"
                        aria-label={"Download " + item.file.name}
                        onClick={() => download(item.result!)}
                      >
                        Download
                      </button>
                    )}
                    <button
                      className="btn"
                      aria-label={"Remove " + item.file.name}
                      onClick={() => remove(i)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </Panel>
            </div>
          </div>
        )}
        <div className="image-privacy">
          <Icon name="shieldCheck" size={20} />
          <div>
            <b>Your images stay on your device</b>
            <span>
              Resizing runs in your browser. Enlarging a photo can soften
              details.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
