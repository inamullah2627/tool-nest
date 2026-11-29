"use client";

import type { DragEvent, ReactNode } from "react";
import { Icon } from "@/components/design/icon";

export function PdfWorkspacePanel({ title, icon, actions, children, className = "" }: { title: string; icon: "file" | "sliders" | "eye" | "check"; actions?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`pdf-panel ${className}`}><header><h2><Icon name={icon} size={20} />{title}</h2>{actions}</header><div className="pdf-panel-body">{children}</div></section>;
}

export function PdfDropZone({ onFiles, compact = false, disabled = false }: { onFiles: (files: File[]) => void; compact?: boolean; disabled?: boolean }) {
  const accept = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); if (!disabled) onFiles(Array.from(event.dataTransfer.files)); };
  return <div className={`pdf-dropzone${compact ? " compact" : ""}`} onDragOver={(event) => event.preventDefault()} onDrop={accept}>
    {compact ? <><Icon name="upload" size={25}/><div><strong>Add More PDF Files</strong><span>or choose files from your device</span></div></> : <div className="pdf-drop-info"><Icon name="file" size={30}/><span>Select multiple PDF documents from your device and combine them into a single PDF file.</span><small>Supported format: PDF · Up to 25 MB per file · Up to 20 files · 100 MB combined · At least 2 files to merge</small></div>}
    <div className="pdf-drop-action">{!compact&&<strong>Drag &amp; Drop Your PDF Files Here</strong>}<label className="btn primary"><Icon name="plus" size={16} />Select PDF Files<input type="file" accept="application/pdf,.pdf" multiple disabled={disabled} onChange={(event) => { onFiles(Array.from(event.target.files ?? [])); event.currentTarget.value = ""; }} /></label></div>
  </div>;
}
