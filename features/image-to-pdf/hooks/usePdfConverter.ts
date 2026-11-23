"use client";

import { useCallback } from "react";
import { toast } from "react-hot-toast";
import { useImageStore } from "../store/useImageStore";
import type { PdfWorkerRequest, PdfWorkerResponse } from "../types";
import { fileToDataUrl } from "../utils/imageCompression";
import { getImageMimeType } from "../utils/fileValidation";
import { createPdfBuffer } from "../utils/pdfGenerator";
import { sanitizePdfFileName } from "../utils/fileName";

function downloadPdf(buffer: ArrayBuffer, fileName: string): void {
  const url = URL.createObjectURL(new Blob([buffer], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sanitizePdfFileName(fileName)}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function usePdfConverter() {
  const images = useImageStore((state) => state.images);
  const editorPages = useImageStore((state) => state.editorPages);
  const isPageEditor = useImageStore((state) => state.isPageEditor);
  const settings = useImageStore((state) => state.settings);
  const setConverting = useImageStore((state) => state.setConverting);
  const setProgress = useImageStore((state) => state.setProgress);

  const convert = useCallback(async () => {
    const pageCount = isPageEditor ? editorPages.length : images.length;
    if (pageCount === 0) {
      toast.error("Tambahkan minimal satu file dulu, ya.");
      return;
    }

    const hasUnprocessedContent = isPageEditor
      ? editorPages.some((page) => page.isCompressing || (page.kind === "image" && (!page.width || !page.height)))
      : images.some((image) => image.isCompressing || (image.kind === "image" && (!image.width || !image.height)));
    if (hasUnprocessedContent) {
      toast.error("Tunggu sebentar, gambar masih diproses.");
      return;
    }

    setConverting(true);
    setProgress(0);

    try {
      let payload: PdfWorkerRequest;
      if (isPageEditor) {
        const sourceFiles = new Map<string, File>();
        editorPages.forEach((page) => {
          if (page.kind === "pdf") sourceFiles.set(page.sourceId, page.file);
        });

        payload = {
          settings,
          pdfSources: await Promise.all(
            [...sourceFiles.entries()].map(async ([id, file]) => ({ id, data: await file.arrayBuffer() })),
          ),
          items: await Promise.all(editorPages.map(async (page) => (
            page.kind === "pdf"
              ? {
                  kind: "pdf-page" as const,
                  sourceId: page.sourceId,
                  pageIndex: page.sourcePageIndex ?? 0,
                }
              : {
                  kind: "image" as const,
                  dataUrl: await fileToDataUrl(page.compressedFile ?? page.file),
                  width: page.width ?? 1,
                  height: page.height ?? 1,
                  mimeType: getImageMimeType(page.compressedFile ?? page.file),
                }
          ))),
        };
      } else {
        payload = {
          settings,
          items: await Promise.all(
            images.map(async (image) => ({
              ...(image.kind === "pdf"
                ? {
                    kind: "pdf" as const,
                    data: await image.file.arrayBuffer(),
                    pageCount: image.pageCount ?? 1,
                  }
                : {
                    kind: "image" as const,
                    dataUrl: await fileToDataUrl(image.compressedFile ?? image.file),
                    width: image.width ?? 1,
                    height: image.height ?? 1,
                    mimeType: getImageMimeType(image.compressedFile ?? image.file),
                  }),
            })),
          ),
        };
      }

      const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        let worker: Worker | undefined;
        try {
          worker = new Worker(new URL("../workers/pdfGenerator.worker.ts", import.meta.url), {
            type: "module",
          });
        } catch {
          createPdfBuffer(payload.items, payload.settings, setProgress, payload.pdfSources).then(resolve).catch(reject);
          return;
        }

        worker.onmessage = (event: MessageEvent<PdfWorkerResponse>) => {
          if (event.data.type === "progress") setProgress(event.data.progress);
          if (event.data.type === "complete") {
            worker?.terminate();
            resolve(event.data.buffer);
          }
          if (event.data.type === "error") {
            worker?.terminate();
            reject(new Error(event.data.message));
          }
        };
        worker.onerror = () => {
          worker?.terminate();
          try {
            createPdfBuffer(payload.items, payload.settings, setProgress, payload.pdfSources).then(resolve).catch(reject);
          } catch (error) {
            reject(error);
          }
        };
        worker.postMessage(payload);
      });

      downloadPdf(buffer, settings.fileName);
      setProgress(100);
      toast.success("Beres! PDF kamu sudah jadi dan sedang diunduh.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Maaf, PDF belum bisa dibuat. Coba lagi ya.");
    } finally {
      setConverting(false);
    }
  }, [editorPages, images, isPageEditor, settings, setConverting, setProgress]);

  return { convert };
}
