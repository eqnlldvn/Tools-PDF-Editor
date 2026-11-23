/// <reference lib="webworker" />

import { createPdfBuffer } from "../utils/pdfGenerator";
import type { PdfWorkerRequest, PdfWorkerResponse } from "../types";

const workerScope = self as unknown as DedicatedWorkerGlobalScope;

workerScope.onmessage = async (event: MessageEvent<PdfWorkerRequest>) => {
  try {
    const buffer = await createPdfBuffer(event.data.items, event.data.settings, (progress) => {
      const response: PdfWorkerResponse = { type: "progress", progress };
      workerScope.postMessage(response);
    }, event.data.pdfSources);
    const response: PdfWorkerResponse = { type: "complete", buffer };
    workerScope.postMessage(response, [buffer]);
  } catch (error) {
    const response: PdfWorkerResponse = {
      type: "error",
      message: error instanceof Error ? error.message : "Maaf, PDF belum bisa dibuat. Coba lagi ya.",
    };
    workerScope.postMessage(response);
  }
};
