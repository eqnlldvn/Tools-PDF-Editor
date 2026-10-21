"use client";

import { FileText, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, RenderTask } from "pdfjs-dist";

interface PdfPageThumbnailProps {
  previewUrl: string;
  pageIndex: number;
  maxWidth?: number;
  maxHeight?: number;
}

export function PdfPageThumbnail({ previewUrl, pageIndex, maxWidth = 150, maxHeight = 168 }: PdfPageThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    let loadingTask: PDFDocumentLoadingTask | undefined;
    let renderTask: RenderTask | undefined;

    if (canvasRef.current) {
      canvasRef.current.width = 0;
      canvasRef.current.height = 0;
    }

    async function renderPage() {
      try {
        const pdfjs = await import("pdfjs-dist");
        if (cancelled) return;

        setStatus("loading");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        loadingTask = pdfjs.getDocument({ url: previewUrl });
        const document = await loadingTask.promise;
        if (cancelled) return;

        const page = await document.getPage(pageIndex + 1);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(maxWidth / baseViewport.width, maxHeight / baseViewport.height);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        renderTask = page.render({ canvas, viewport });
        await renderTask.promise;
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    void renderPage();
    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask?.destroy().catch(() => undefined);
    };
  }, [maxHeight, maxWidth, pageIndex, previewUrl]);

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#edf2f8]">
      <canvas ref={canvasRef} className={status === "ready" ? "max-h-full max-w-full object-contain" : "hidden"} />
      {status === "loading" ? <LoaderCircle className="animate-spin text-[#3867ff]" size={21} /> : null}
      {status === "error" ? <FileText className="text-[#d45c6b]" size={27} /> : null}
    </div>
  );
}
