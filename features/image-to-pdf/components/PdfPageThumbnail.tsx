"use client";

import { FileText, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
    let cleanup: (() => Promise<void>) | undefined;

    async function renderPage() {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const loadingTask = pdfjs.getDocument({ url: previewUrl });
        cleanup = () => loadingTask.destroy();
        const document = await loadingTask.promise;
        const page = await document.getPage(pageIndex + 1);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(maxWidth / baseViewport.width, maxHeight / baseViewport.height);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    void renderPage();
    return () => {
      cancelled = true;
      void cleanup?.();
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
