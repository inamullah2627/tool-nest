"use client";

import { useEffect, useRef, useState } from "react";
import {usePreviewDocument,RenderedPage,type Source} from "@/components/tools/pdf-renderer";
import { Icon } from "@/components/design/icon";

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
