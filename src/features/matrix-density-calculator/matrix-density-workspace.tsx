"use client";

import { useEffect, useRef } from "react";
import { mxWs } from "./reference-workspace";
import "./matrix.css";

export function MatrixDensityWorkspace() {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = document.createElement("div");
    container.current?.append(host);
    mxWs(host);
    return () => host.remove();
  }, []);
  return <section className="tool-workspace-section matrix-density-section"><div className="wrap min-w-0"><div ref={container} /><p className="examples-note">All calculations run locally in your browser. Your matrix is not uploaded to a server.</p></div></section>;
}
