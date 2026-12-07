"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Icon } from "@/components/design/icon";

type Source = ArrayBuffer | Blob;
type Loaded = {
  source: Source;
  document?: PDFDocumentProxy;
  release?: () => void;
  error?: string;
};

// An RGBA backing store uses about 32 MiB at this limit, before PDF.js temporary resources.
const MAX_PIXELS = 8 * 1024 * 1024;
const MAX_EDGE = 4096;

function usePreviewDocument(source: Source | undefined) {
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
      } catch {
        release();
        if (!disposed)
          setLoaded({
            source: input,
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

function RenderedPage({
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

export function PdfThumbnail({
  bytes,
  pages,
}: {
  bytes: ArrayBuffer;
  pages: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const target = host.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const loaded = usePreviewDocument(visible ? bytes : undefined);
  return (
    <div className="pdf-thumb" ref={host} aria-hidden="true">
      {loaded?.document && (
        <RenderedPage
          document={loaded.document}
          number={1}
          scale={0.22}
          onSettled={loaded.release}
        />
      )}
      <span>{pages}p</span>
    </div>
  );
}

export function PdfPreview({
  source,
  name,
  rotation = 0,
  opener,
  onClose,
}: {
  source: Source;
  name: string;
  rotation?: number;
  opener: HTMLButtonElement;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [fullscreenError, setFullscreenError] = useState("");
  const loaded = usePreviewDocument(source);
  const pages = loaded?.document?.numPages ?? 0;
  useEffect(() => {
    const element = dialog.current;
    const fullscreenTarget = card.current;
    element?.showModal();
    close.current?.focus();
    return () => {
      if (document.fullscreenElement === fullscreenTarget && fullscreenTarget)
        void document.exitFullscreen().catch(() => {});
      element?.close();
      if (opener.isConnected) opener.focus();
    };
  }, [opener]);

  async function toggleFullscreen() {
    setFullscreenError("");
    try {
      if (document.fullscreenElement === card.current && card.current)
        await document.exitFullscreen();
      else if (card.current?.requestFullscreen)
        await card.current.requestFullscreen();
      else setFullscreenError("Fullscreen is unavailable in this browser.");
    } catch {
      setFullscreenError("Fullscreen could not be opened.");
    }
  }

  return (
    <dialog
      ref={dialog}
      className="pdf-modal"
      aria-label={"Preview " + name}
      onCancel={(event) => {
        event.preventDefault();
        if (!document.fullscreenElement) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const buttons = [
          ...event.currentTarget.querySelectorAll<HTMLElement>(
            "button:not(:disabled), [tabindex='0']",
          ),
        ];
        const first = buttons[0],
          last = buttons.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      <div className="pdf-modal-card" ref={card}>
        <header>
          <div className="pdf-preview-title">
            <strong title={name}>{name}</strong>
            <span>
              {pages
                ? page + " of " + pages
                : loaded?.error
                  ? "Preview unavailable"
                  : "Loading preview…"}
            </span>
          </div>
          <div className="pdf-modal-tools">
            <button
              className="ib"
              onClick={() => setZoom((v) => Math.max(0.5, v - 0.25))}
              disabled={zoom <= 0.5}
              aria-label="Zoom out"
            >
              −
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button
              className="ib"
              onClick={() => setZoom((v) => Math.min(2.5, v + 0.25))}
              disabled={zoom >= 2.5}
              aria-label="Zoom in"
            >
              +
            </button>
            <button
              className="ib"
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen"
            >
              <Icon name="maximize" size={17} />
            </button>
            <button
              className="ib"
              ref={close}
              onClick={onClose}
              aria-label="Close preview"
            >
              <Icon name="x" size={18} />
            </button>
          </div>
        </header>
        <div
          className="pdf-canvas-wrap"
          role="region"
          tabIndex={0}
          aria-label="PDF page preview"
        >
          {fullscreenError && (
            <p className="pdf-error" role="status">
              {fullscreenError}
            </p>
          )}
          {loaded?.error && (
            <p className="pdf-error" role="status">
              {loaded.error}
            </p>
          )}
          {!loaded && (
            <p className="pdf-render-status" role="status">
              Loading PDF…
            </p>
          )}
          {loaded?.document && (
            <RenderedPage
              key={[page, zoom, rotation].join("/")}
              document={loaded.document}
              number={page}
              scale={1.35 * zoom}
              rotation={rotation}
              announce
            />
          )}
        </div>
        <footer>
          <button
            className="btn"
            disabled={page <= 1}
            onClick={() => setPage((v) => v - 1)}
          >
            Previous
          </button>
          <button
            className="btn"
            disabled={!pages || page >= pages}
            onClick={() => setPage((v) => v + 1)}
          >
            Next
          </button>
        </footer>
      </div>
    </dialog>
  );
}
