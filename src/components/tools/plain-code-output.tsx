import { useId } from "react";

// Bound the render cost of per-line and per-token elements in code view.
export function shouldHighlightCode(metrics: {
  lines: number;
  characters: number;
}) {
  return metrics.lines <= 2_000 && metrics.characters <= 100_000;
}

export function PlainCodeOutput({
  code,
  label,
  wrap,
}: {
  code: string;
  label: string;
  wrap: boolean;
}) {
  const noticeId = useId();

  return (
    <>
      <p className="pad" id={noticeId}>
        Large output is shown without syntax highlighting.
      </p>
      <pre
        aria-describedby={noticeId}
        aria-label={label}
        aria-live="off"
        className={`oc code-output plain-code-output ${wrap ? "wrap" : ""}`}
        tabIndex={0}
      >
        <code>{code}</code>
      </pre>
    </>
  );
}
