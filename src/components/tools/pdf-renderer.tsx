"use client";
import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
export type Source = ArrayBuffer | Blob;
type Loaded = {
  source: Source;
  document?: PDFDocumentProxy;
  release?: () => void;
  error?: string;
  locked?: boolean;
};

// An RGBA backing store uses about 32 MiB at this limit, before PDF.js temporary resources.
const MAX_PIXELS = 8 * 1024 * 1024;
const MAX_EDGE = 4096;

export function usePreviewDocument(source: Source | undefined) {
  const [loaded, setLoaded] = useState<Loaded>();
  useEffect(() => {
    if (!source) return;
    let disposed = false;
    let task:
      | { destroy: () => Promise<void>; promise: Promise<PDFDocumentProxy> }
      | undefined;
    const release = () => {
      const owned = task;
      task = undefined;
      // Destroy the loading task, its document transport, and its worker.
      void owned?.destroy().catch(() => {});
    };
    async function load(input: Source) {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        if (disposed) return;
        const buffer =
          input instanceof Blob ? await input.arrayBuffer() : input.slice(0);
        if (disposed) return;
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
        task = pdfjs.getDocument({
          data: new Uint8Array(buffer),
          enableXfa: false,
        });
        const document = await task.promise;
        if (!disposed) setLoaded({ source: input, document, release });
      } catch (error) {
        release();
        if (!disposed)
          setLoaded({
            source: input,
            locked:
              error instanceof Error && error.name === "PasswordException",
            error:
              "This PDF preview could not be opened. Merging may still work.",
          });
      }
    }
    void load(source);
    return () => {
      disposed = true;
      release();
    };
  }, [source]);
  return loaded?.source === source ? loaded : undefined;
}

export function RenderedPage({
  document,
  number,
  scale,
  rotation = 0,
  announce = false,
  onSettled,
}: {
  document: PDFDocumentProxy;
  number: number;
  scale: number;
  rotation?: number;
  announce?: boolean;
  onSettled?: () => void;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{
    key: string;
    limited?: boolean;
    error?: boolean;
  }>();
  const key = [number, scale, rotation].join("/");
  useEffect(() => {
    let disposed = false;
    let task: { cancel: () => void; promise: Promise<void> } | undefined;
    let canvas: HTMLCanvasElement | undefined;
    async function render() {
      try {
        const page = await document.getPage(number);
        if (disposed) return;
        const angle = (page.rotate + rotation) % 360;
        const requested = page.getViewport({ scale, rotation: angle });
        const { width, height } = requested;
        if (
          !Number.isFinite(width) ||
          !Number.isFinite(height) ||
          width <= 0 ||
          height <= 0
        )
          throw new Error("Invalid PDF page dimensions");
        const limit = announce ? MAX_PIXELS : 160 * 160;
        const edge = announce ? MAX_EDGE : 220;
        const factor = Math.min(
          1,
          edge / width,
          edge / height,
          Math.sqrt(limit / width / height),
        );
        const viewport =
          factor < 1
            ? page.getViewport({ scale: scale * factor, rotation: angle })
            : requested;
        canvas = window.document.createElement("canvas");
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        canvas.setAttribute("aria-hidden", "true");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas unavailable");
        task = page.render({ canvas, canvasContext: context, viewport });
        await task.promise;
        if (disposed) return;
        holder.current?.replaceChildren(canvas);
        setState({ key, limited: factor < 1 });
      } catch {
        if (!disposed) setState({ key, error: true });
      } finally {
        task = undefined;
        if (!disposed) onSettled?.();
      }
    }
    void render();
    return () => {
      disposed = true;
      task?.cancel();
      if (canvas) {
        canvas.remove();
        canvas.width = 0;
        canvas.height = 0;
      }
    };
  }, [document, number, scale, rotation, announce, key, onSettled]);

  const ready = state?.key === key;
  return (
    <>
      {announce && (
        <div role="status" className="pdf-render-status">
          {!ready
            ? "Rendering page…"
            : state.error
              ? "This page could not be rendered. Try another page or zoom level."
              : state.limited
                ? "Preview resolution is limited for this page. The PDF keeps its original dimensions."
                : ""}
        </div>
      )}
      <div ref={holder} />
    </>
  );
}
