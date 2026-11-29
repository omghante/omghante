"use client";

import React, { useEffect, useId, useState } from "react";
import mermaid from "mermaid";

let mermaidInitialized = false;

function initMermaidLight() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    securityLevel: "loose",
    suppressErrorRendering: true,
    themeVariables: {
      background: "#ffffff",
      primaryColor: "#f5f5f5",
      primaryTextColor: "#171717",
      primaryBorderColor: "#d4d4d4",
      lineColor: "#525252",
      secondaryColor: "#fafafa",
      tertiaryColor: "#ffffff",
      clusterBkg: "#fafafa",
      clusterBorder: "#e5e5e5",
      edgeLabelBackground: "#ffffff",
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      fontSize: "13px",
    },
  });
  mermaidInitialized = true;
}

function sanitizeMermaidChart(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("quadrantChart")) {
    return trimmed;
  }

  return trimmed
    .split("\n")
    .map((line) => {
      const t = line.trim();
      // Mermaid 12 quadrantChart lexer rejects parentheses/slashes in unquoted quadrant labels & quoted point names
      if (/^(title|quadrant-[1-4]|x-axis|y-axis)\s+/i.test(t)) {
        return line.replace(/[()]/g, "").replace(/\s*\/\s*/g, " - ");
      }
      const pointMatch = line.match(/^(\s*)"([^"]+)"(\s*:\s*\[[^\]]+\]\s*)$/);
      if (pointMatch) {
        const cleanName = pointMatch[2].replace(/[():]/g, "");
        return `${pointMatch[1]}${cleanName}${pointMatch[3]}`;
      }
      return line;
    })
    .join("\n");
}

export default function MermaidDiagram({ chart }: { chart: string }) {
  const rawId = useId();
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    initMermaidLight();

    async function renderDiagram() {
      const sanitized = sanitizeMermaidChart(chart);
      try {
        await mermaid.parse(sanitized);
        const { svg: renderedSvg } = await mermaid.render(diagramId, sanitized);
        if (
          !renderedSvg ||
          renderedSvg.includes("Syntax error in text") ||
          renderedSvg.includes("aria-roledescription=\"error\"")
        ) {
          throw new Error("Mermaid render error");
        }
        if (isMounted) {
          setSvg(renderedSvg);
          setError(false);
        }
      } catch {
        // Clean up any stray error container mermaid may have appended to document.body
        const stray = document.getElementById(`d${diagramId}`);
        if (stray) stray.remove();
        if (isMounted) {
          setError(true);
        }
      }
    }

    renderDiagram();

    return () => {
      isMounted = false;
    };
  }, [chart, diagramId]);

  if (error) {
    return (
      <pre className="my-5 p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 font-mono text-xs text-neutral-800 leading-relaxed overflow-x-auto">
        <code>{chart}</code>
      </pre>
    );
  }

  if (!svg) {
    return (
      <div className="my-6 rounded-xl border border-neutral-200 bg-white p-6 flex items-center justify-center">
        <div className="h-32 w-full max-w-md bg-neutral-50 rounded-lg animate-pulse" />
      </div>
    );
  }

  return (
    <div
      className="my-6 rounded-xl border border-neutral-200 bg-white p-5 overflow-x-auto flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
