"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/design/icon";

export function ImageDropZone({
  active,
  single = false,
  jpegOnly = false,
  action = "compressing",
  limitText,
  disabled,
  compact = false,
  count = 0,
  onFiles,
}: {
  active: boolean;
  single?: boolean;
  jpegOnly?: boolean;
  action?: string;
  limitText?: string;
  disabled?: boolean;
  compact?: boolean;
  count?: number;
  onFiles: (files: File[]) => void;
}) {
  return (
    <label
      className={`image-drop-zone ${compact ? "is-compact" : ""} ${active ? "is-active" : ""} ${disabled ? "is-disabled" : ""}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        if (!disabled) onFiles(Array.from(event.dataTransfer.files));
      }}
    >
      <input
        type="file"
        accept={
          jpegOnly
            ? "image/jpeg,.jpg,.jpeg"
            : "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        }
        multiple={!single}
        disabled={disabled}
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.currentTarget.value = "";
        }}
      />
      {single && compact ? (
        <>
          <span className="image-drop-icon">
            <Icon name="repeat" size={20} />
          </span>
          <strong>Replace image</strong>
          <span>Drop a new file here or browse your device.</span>
        </>
      ) : compact ? (
        <>
          <span className="image-drop-icon">
            <Icon name="upload" size={20} />
          </span>
          <span>
            Drag and drop more images here, or click to add more. <b>{count}</b>{" "}
            of 20 selected.
          </span>
        </>
      ) : (
        <>
          <span className="image-drop-icon">
            <Icon name="upload" size={30} />
          </span>
          <strong>
            {single
              ? "Drag & Drop Your Image Here"
              : "Drag & Drop Your Images Here"}
          </strong>
          <span>
            {single ? (
              "Choose a photo from your device or drop it here to start cropping."
            ) : (
              <>
                Choose images from your device or drag and drop them here to
                start {jpegOnly ? "building your PDF" : action}.
              </>
            )}
          </span>
          <span className="btn primary">
            <Icon name="image" size={16} />
            {single ? "Browse files" : "Select Images"}
          </span>
          <div className="image-format-chips">
            <i>JPG</i>
            <i>JPEG</i>
            {!jpegOnly && (
              <>
                <i>PNG</i>
                <i>WebP</i>
              </>
            )}
          </div>
          <small>
            {limitText ?? (single
              ? "One image up to 20 MiB · 50 MP · 16,384 px per side"
              : "Up to 20 images per batch, 20 MiB per image. Your images stay on your device.")}
          </small>
        </>
      )}
    </label>
  );
}

export function ImageWorkspacePanel({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`image-panel ${className}`} aria-label={title}>
      <header>
        <b>{title}</b>
        {action}
      </header>
      <div className="image-panel-body">{children}</div>
    </section>
  );
}

export function ImageStatGrid({
  items,
}: {
  items: Array<[string, string, string?]>;
}) {
  return (
    <div className="image-stats">
      {items.map(([label, value, tone]) => (
        <div key={label} className={tone ? `is-${tone}` : ""}>
          <span>{label}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
