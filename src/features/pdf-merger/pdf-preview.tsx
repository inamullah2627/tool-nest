"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Icon } from "@/components/design/icon";

export function PdfThumbnail({ bytes, pages }: { bytes: ArrayBuffer; pages: number }) {
  const host = useRef<HTMLDivElement>(null); const canvas = useRef<HTMLCanvasElement>(null); const [visible, setVisible] = useState(false);
  useEffect(() => { const target=host.current; if(!target)return; const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setVisible(true);observer.disconnect();}},{rootMargin:"160px"}); observer.observe(target); return()=>observer.disconnect(); },[]);
  useEffect(()=>{if(!visible)return;let disposed=false;let task: {destroy:()=>Promise<void>;promise:Promise<PDFDocumentProxy>}|undefined;(async()=>{try{const pdfjs=await import("pdfjs-dist/legacy/build/pdf.mjs");pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs",import.meta.url).toString();task=pdfjs.getDocument({data:new Uint8Array(bytes.slice(0)),enableXfa:false});const doc=await task.promise;const page=await doc.getPage(1);const viewport=page.getViewport({scale:.22});const target=canvas.current;if(!target||disposed)return;target.width=viewport.width;target.height=viewport.height;await page.render({canvas:target,canvasContext:target.getContext("2d")!,viewport}).promise;await doc.cleanup();}catch{}})();return()=>{disposed=true;void task?.destroy();}},[bytes,visible]);
  return <div className="pdf-thumb" ref={host}><canvas ref={canvas}/><span>{pages}p</span></div>;
}

export function PdfPreview({ bytes, name, rotation = 0, onClose }: { bytes: ArrayBuffer; name: string; rotation?: number; onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState(1); const [pages, setPages] = useState(0); const [zoom, setZoom] = useState(1); const [error, setError] = useState("");
  useEffect(() => {
    let disposed = false; let document: PDFDocumentProxy | undefined; let task: { destroy: () => Promise<void>; promise: Promise<PDFDocumentProxy> } | undefined;
    (async () => { try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      task = pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), enableXfa: false });
      const loadedDocument = await task.promise; document = loadedDocument; if (disposed) return; setPages(loadedDocument.numPages);
      const pdfPage = await loadedDocument.getPage(page); const viewport = pdfPage.getViewport({ scale: 1.35 * zoom, rotation: (pdfPage.rotate + rotation) % 360 }); const target = canvas.current; if (!target || disposed) return;
      target.width = viewport.width; target.height = viewport.height; await pdfPage.render({ canvas: target, canvasContext: target.getContext("2d")!, viewport }).promise;
    } catch { if (!disposed) setError("This PDF preview could not be rendered. Merging may still work."); } })();
    return () => { disposed = true; void document?.cleanup(); void task?.destroy(); };
  }, [bytes, page, rotation, zoom]);
  return <div className="pdf-modal" role="dialog" aria-modal="true" aria-label={`Preview ${name}`}><div className="pdf-modal-card">
    <header><div><strong>{name}</strong><span>{pages ? `${page} of ${pages}` : "Loading preview…"}</span></div><div className="pdf-modal-tools"><button className="ib" onClick={() => setZoom((v) => Math.max(.5, v - .25))} aria-label="Zoom out">−</button><span>{Math.round(zoom * 100)}%</span><button className="ib" onClick={() => setZoom((v) => Math.min(2.5, v + .25))} aria-label="Zoom in">+</button><button className="ib" onClick={() => document.fullscreenElement ? document.exitFullscreen() : canvas.current?.closest(".pdf-modal-card")?.requestFullscreen()} aria-label="Fullscreen"><Icon name="maximize" size={17}/></button><button className="ib" onClick={onClose} aria-label="Close"><Icon name="x" size={18}/></button></div></header>
    <div className="pdf-canvas-wrap">{error ? <p className="pdf-error">{error}</p> : <canvas ref={canvas}/>}</div>
    <footer><button className="btn" disabled={page <= 1} onClick={() => setPage((v) => v - 1)}>Previous</button><button className="btn" disabled={!pages || page >= pages} onClick={() => setPage((v) => v + 1)}>Next</button></footer>
  </div></div>;
}
