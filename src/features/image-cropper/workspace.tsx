"use client";
import { Icon } from "@/components/design/icon";
import { useEffect, useRef, useState } from "react";
import {
  ImageDropZone,
  ImageWorkspacePanel as Panel,
} from "@/components/tools/image-workspace";
import {
  inspectImageFileHeader,
  inspectImageDimensions,
  validateImageFile,
  mimeFor,
  extensionFor,
  type ImageFormat,
} from "@/lib/image/image-compressor";
import {
  drag,
  fit,
  oriented,
  paint,
  place,
  safeSize,
  validBox,
  type Box,
} from "@/lib/image/image-cropper";
import "./crop.css";

type Source = { id: number; img: ImageBitmap; file: File; format: ImageFormat };
export function Workspace() {
  const [source, set] = useState<Source>();
  const [error, fail] = useState("");
  const [busy, loading] = useState(false);
  const current = useRef<ImageBitmap | null>(null);
  const generation = useRef(0);
  useEffect(
    () => () => {
      generation.current++;
      current.current?.close();
    },
    [],
  );
  function remove() {
    current.current?.close();
    current.current = null;
    set(undefined);
    fail("");
  }
  async function load(files: File[]) {
    if (!files.length || busy) return;
    const id = ++generation.current;
    loading(true);
    fail("");
    try {
      const file = files[0];
      const problem = validateImageFile(file);
      if (files.length !== 1) throw Error("Choose one image at a time.");
      if (problem) throw Error(problem);
      const h = await inspectImageFileHeader(file);
      if (h.error || !h.format || h.animated)
        throw Error("Choose a valid static JPG, PNG or WebP.");
      const size = await inspectImageDimensions(file, h.format);
      const limit = "Image exceeds 50 MP or 16,384 pixels per side.";
      if (size && !safeSize(size)) throw Error(limit);
      const img = await createImageBitmap(file).catch(() => {
        throw Error("Cannot decode this image. Try another file.");
      });
      if (id !== generation.current) {
        img.close();
        return;
      }
      if (!safeSize(img)) {
        img.close();
        throw Error(limit);
      }
      current.current?.close();
      current.current = img;
      set({ id, img, file, format: h.format });
    } catch (e) {
      fail(e instanceof Error ? e.message : "Cannot read image.");
    } finally {
      loading(false);
    }
  }
  const [saving, save] = useState(false);
  return (
    <section className="tool-section image-compressor-section">
      <div className="wrap cropper">
        <ImageDropZone
          single
          compact={!!source}
          active={false}
          disabled={busy || saving}
          onFiles={load}
        />
        <div role="status">
          {busy ? "Reading image…" : saving ? "Preparing crop…" : ""}
        </div>
        {error && (
          <div role="alert" className="image-notice">
            {error}{" "}
            <button className="btn" onClick={() => fail("")}>
              Dismiss
            </button>
          </div>
        )}
        {source && (
          <div inert={busy || saving}>
            <Editor
              key={source.id}
              {...source}
              remove={remove}
              save={save}
              fail={fail}
            />
          </div>
        )}
        <div className="image-privacy">
          <Icon name="shieldCheck" size={20} />
          <div>
            <b>Your image stays private</b>
            <span>
              Cropping happens in your browser. Your photo stays on this device.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
function Editor({
  img,
  file,
  format,
  remove,
  save,
  fail,
}: Source & {
  remove: () => void;
  save: (v: boolean) => void;
  fail: (s: string) => void;
}) {
  const [turn, rotate] = useState(0);
  const size = oriented(img, turn);
  const { width: w, height: h } = size;
  const [box, update] = useState(() => fit(img, img.width / img.height, 0.8));
  const [mode, select] = useState("Free");
  const [custom, setCustom] = useState(["3", "2"]);
  const [locked, lock] = useState(0);
  const [zoom, magnify] = useState(1);
  const [pan, setPan] = useState(false);
  const [draft, edit] = useState<string[]>();
  const [result, output] = useState("");
  const circle = mode === "Circle";
  const canvas = useRef<HTMLCanvasElement>(null);
  const after = useRef<HTMLCanvasElement>(null);
  const gesture = useRef<{ box: Box; x: number; y: number; action: string }>(
    null,
  );
  useEffect(() => {
    paint(
      canvas.current!,
      img,
      turn,
      { x: 0, y: 0, width: w, height: h },
      false,
      Math.min(1, 2400 / Math.max(w, h)),
    );
  }, [img, turn, w, h]);
  useEffect(() => {
    paint(
      after.current!,
      img,
      turn,
      box,
      circle,
      Math.min(1, 600 / Math.max(box.width, box.height)),
    );
  }, [img, turn, box, circle]);
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result);
    },
    [result],
  );
  function change(b: Box) {
    update(b);
    output("");
    edit(undefined);
    fail("");
  }
  function preset(name: string, values = custom, t = turn) {
    const s = oriented(img, t);
    const [a, b] = (name === "Custom" ? values : name.split(":")).map(Number);
    const r =
      name === "Circle"
        ? 1
        : name === "Original"
          ? img.width / img.height
          : name === "Free"
            ? 0
            : a / b;
    if (name === "Custom" && (!Number.isFinite(r) || r <= 0)) {
      setCustom(["3", "2"]);
      preset("Custom", ["3", "2"], t);
      return;
    }
    select(name);
    lock(r || 0);
    change(
      name === "Free" && t === turn
        ? box
        : fit(s, r || s.width / s.height, r ? 1 : 0.8),
    );
  }
  const badRatio =
    mode === "Custom" &&
    (!custom.every((v) => Number.isInteger(+v) && +v > 0 && +v <= 16384) ||
      locked > w ||
      locked < 1 / h);
  const invalid = badRatio || !!draft;
  function pixels(i: number, value: string) {
    const v = draft?.slice() ?? [String(box.width), String(box.height)];
    v[i] = value;
    if (locked)
      v[1 - i] = String(Math.round(i ? +value * locked : +value / locked));
    const next = place({ ...box, width: +v[0], height: +v[1] }, size);
    if (validBox(next, size)) change(next);
    else {
      edit(v);
      output("");
    }
  }
  const type = circle ? "png" : format;
  async function encode() {
    save(true);
    fail("");
    const c = document.createElement("canvas");
    try {
      paint(c, img, turn, box, circle);
      const blob = await new Promise<Blob | null>((resolve) =>
        c.toBlob(resolve, mimeFor(type), 0.94),
      );
      if (!blob || blob.type !== mimeFor(type)) throw Error();
      output(URL.createObjectURL(blob));
    } catch {
      fail("Export failed. Try a smaller crop or another browser.");
    } finally {
      c.width = c.height = 0;
      save(false);
    }
  }
  return (
    <>
      <div className="crop-row crop-file">
        <Icon name="image" size={22} />
        <b>{file.name}</b> {img.width} × {img.height} px ·{" "}
        {(file.size / 1024).toFixed(1)} KiB{" "}
        <button className="btn" onClick={remove}>
          <Icon name="trash" size={16} /> Remove image
        </button>
      </div>
      <div className="image-workspace">
        <Panel title="Crop settings">
          <label>
            Aspect ratio
            <select
              className="sel"
              value={mode}
              onChange={(e) => preset(e.target.value)}
            >
              {[
                "Free",
                "Original",
                "1:1",
                "4:3",
                "3:2",
                "16:9",
                "9:16",
                "Custom",
                "Circle",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {mode === "Custom" && (
            <div className="crop-pair">
              {custom.map((v, i) => (
                <label key={i}>
                  Ratio {i ? "height" : "width"}
                  <input
                    type="number"
                    min="1"
                    value={v}
                    onChange={(e) => {
                      const values = custom.slice();
                      values[i] = e.target.value;
                      setCustom(values);
                      output("");
                      if (values.every((n) => +n > 0 && +n <= 16384))
                        preset("Custom", values);
                    }}
                  />
                </label>
              ))}
            </div>
          )}
          <div className="crop-pair">
            {[box.width, box.height].map((n, i) => (
              <label key={i}>
                {i ? "Height" : "Width"} (px)
                <input
                  type="number"
                  min="1"
                  value={draft?.[i] ?? n}
                  onChange={(e) => pixels(i, e.target.value)}
                />
              </label>
            ))}
          </div>
          <label>
            <input
              type="checkbox"
              checked={!!locked}
              disabled={circle}
              onChange={() => {
                select("Free");
                lock(locked ? 0 : box.width / box.height);
                change(box);
              }}
            />{" "}
            Lock aspect ratio
          </label>
          {invalid && (
            <p role="alert">
              Enter positive whole numbers that fit within {w} × {h} pixels.
            </p>
          )}
          <div className="crop-row">
            {[-1, 1].map((n) => (
              <button
                className="btn"
                key={n}
                onClick={() => {
                  rotate(turn + n);
                  preset(
                    mode === "Custom" && badRatio ? "Free" : mode,
                    custom,
                    turn + n,
                  );
                }}
              >
                Rotate {n < 0 ? "left" : "right"}
              </button>
            ))}
            <button
              className="btn"
              onClick={() => {
                rotate(0);
                select("Free");
                lock(0);
                magnify(1);
                setPan(false);
                change(fit(img, img.width / img.height, 0.8));
              }}
            >
              <Icon name="rotate" size={16} /> Reset crop
            </button>
          </div>
        </Panel>
        <Panel title="Before · Select an area">
          <div className="crop-row">
            <button
              className="btn"
              disabled={zoom === 1}
              onClick={() => magnify(zoom - 0.5)}
            >
              Zoom out
            </button>
            {zoom * 100}%
            <button
              className="btn"
              disabled={zoom === 4}
              onClick={() => magnify(zoom + 0.5)}
            >
              Zoom in
            </button>
            <button
              className="btn"
              aria-pressed={pan}
              onClick={() => setPan(!pan)}
            >
              {pan ? "Move image ✓" : "Move image"}
            </button>
          </div>
          <div className="crop-scroll">
            <div
              className="crop-stage"
              style={{
                width: zoom * 100 + "%",
                maxWidth: ((520 * w) / h) * zoom,
              }}
            >
              <div
                style={{
                  transform: pan
                    ? `translate(${50 - ((box.x + box.width / 2) * 100) / w}%, ${50 - ((box.y + box.height / 2) * 100) / h}%)`
                    : undefined,
                }}
              >
                <canvas ref={canvas} aria-label="Source image" />
                <div
                  className="crop-box"
                  role="group"
                  aria-label="Crop selection"
                  aria-describedby="crop-help"
                  tabIndex={0}
                  style={{
                    left: (box.x / w) * 100 + "%",
                    top: (box.y / h) * 100 + "%",
                    width: (box.width / w) * 100 + "%",
                    height: (box.height / h) * 100 + "%",
                    borderRadius: circle ? "50%" : 0,
                  }}
                  onKeyDown={(e) => {
                    if (!e.key.startsWith("Arrow")) return;
                    e.preventDefault();
                    change(
                      drag(
                        box,
                        size,
                        e.shiftKey ? "se" : pan ? "pan" : "move",
                        Number(e.key === "ArrowRight") -
                          Number(e.key === "ArrowLeft"),
                        Number(e.key === "ArrowDown") -
                          Number(e.key === "ArrowUp"),
                        locked,
                      ),
                    );
                  }}
                  onPointerDown={(e) => {
                    if (!e.isPrimary) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    gesture.current = {
                      box,
                      x: e.clientX,
                      y: e.clientY,
                      action:
                        (e.target as HTMLElement).dataset.handle ||
                        (pan ? "pan" : "move"),
                    };
                  }}
                  onPointerMove={(e) => {
                    const g = gesture.current;
                    if (!g || !e.currentTarget.hasPointerCapture(e.pointerId))
                      return;
                    const rect = canvas.current!.getBoundingClientRect();
                    change(
                      drag(
                        g.box,
                        size,
                        g.action,
                        ((e.clientX - g.x) * w) / rect.width,
                        ((e.clientY - g.y) * h) / rect.height,
                        locked,
                      ),
                    );
                  }}
                  onLostPointerCapture={() => (gesture.current = null)}
                >
                  {["nw", "ne", "sw", "se"].map((k) => (
                    <span key={k} data-handle={k} className={k} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p id="crop-help">
            Drag the selection or its corners. Use arrow keys to move and Shift
            + arrows to resize. Choose Move image to drag the photo inside a
            centered frame. Zoom changes the view only.
          </p>
        </Panel>
      </div>
      <Panel title="After · Cropped preview">
        <canvas
          className="crop-after"
          ref={after}
          aria-label="Cropped image preview"
        />
        <div className="crop-row" aria-live="polite">
          <b>
            {box.width} × {box.height} px · {extensionFor(type).toUpperCase()}
          </b>
          {result ? (
            <a
              className="btn primary"
              download={
                file.name.replace(/\.[^.]+$/, "") +
                "-cropped." +
                extensionFor(type)
              }
              href={result}
            >
              <Icon name="download" size={16} /> Download cropped image
            </a>
          ) : (
            <button className="btn primary" disabled={invalid} onClick={encode}>
              <Icon name="crop" size={16} /> Crop image
            </button>
          )}
          <button className="btn" onClick={remove}>
            Crop another image
          </button>
        </div>
      </Panel>
    </>
  );
}
