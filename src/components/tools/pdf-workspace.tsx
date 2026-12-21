"use client";

import { useId, type DragEvent, type ReactNode, type Ref } from "react";
import { Icon } from "@/components/design/icon";

export function PdfWorkspacePanel({
  title,
  icon,
  actions,
  children,
  className = "",
}: {
  title: string;
  icon: "file" | "sliders" | "eye" | "check";
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={"pdf-panel " + className}>
      <header>
        <h2>
          <Icon name={icon} size={20} />
          {title}
        </h2>
        {actions}
      </header>
      <div className="pdf-panel-body">{children}</div>
    </section>
  );
}

export function PdfDropZone({
  onFiles,
  compact = false,
  single = false,
  disabled = false,
  inputRef,
}: {
  onFiles: (files: File[]) => void;
  compact?: boolean;
  single?: boolean;
  disabled?: boolean;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const description = useId();
  const limits = (
    <p id={description} className="pdf-upload-limits">
      {single ? (
        "One PDF up to 50 MiB and 200 pages."
      ) : (
        <>
          PDF only. Add 2–20 files, up to 25 MiB and 1,000 pages each. The batch
          limit is 100 MiB and 3,000 pages.
        </>
      )}
    </p>
  );
  const accept = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) onFiles(Array.from(event.dataTransfer.files));
  };
  return (
    <div
      className={"pdf-dropzone" + (compact ? " compact" : "")}
      onDragOver={(event) => event.preventDefault()}
      onDrop={accept}
    >
      {compact ? (
        <>
          <Icon name="upload" size={25} />
          <div>
            <strong>Add More PDF Files</strong>
            <span>or choose files from your device</span>
            {limits}
          </div>
        </>
      ) : (
        <div className="pdf-drop-info">
          <Icon name="file" size={30} />
          <span>
            {single
              ? "Choose a PDF from your device."
              : "Select PDF documents from your device."}
          </span>
          {limits}
        </div>
      )}
      <div className="pdf-drop-action">
        {!compact && (
          <strong>
            {single
              ? "Drag and drop your PDF here"
              : "Drag & Drop Your PDF Files Here"}
          </strong>
        )}
        <label className="btn primary">
          <Icon name="plus" size={16} />
          {single ? "Browse PDF" : "Select PDF Files"}
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple={!single}
            disabled={disabled}
            aria-describedby={description}
            onChange={(event) => {
              onFiles(Array.from(event.target.files ?? []));
              event.currentTarget.value = "";
            }}
          />
        </label>
      </div>
    </div>
  );
}
