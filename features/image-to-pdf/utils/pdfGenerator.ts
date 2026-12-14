import { PDFDocument } from "pdf-lib";
import { jsPDF } from "jspdf";
import type { PdfDocumentInput, PdfImageInput, PdfSettings, PdfSourceInput } from "../types";
import { calculateImagePlacement, getPageDimensions, imageFormatFromMime } from "./pdfUtils";

const MM_TO_POINTS = 72 / 25.4;

function normalizedSettings(settings: PdfSettings): PdfSettings {
  return { ...settings, pageSize: "a4" };
}

function createImagePageBuffer(image: PdfImageInput, settings: PdfSettings): ArrayBuffer {
  const page = getPageDimensions(settings, image.width, image.height);
  const document = new jsPDF({
    unit: "mm",
    format: [page.width, page.height],
    orientation: page.orientation,
    compress: true,
  });
  const placement = calculateImagePlacement(
    page.width,
    page.height,
    settings.marginMm,
    image.width,
    image.height,
  );

  document.addImage(
    image.dataUrl,
    imageFormatFromMime(image.mimeType),
    placement.x,
    placement.y,
    placement.width,
    placement.height,
    undefined,
    "FAST",
  );

  return document.output("arraybuffer") as ArrayBuffer;
}

async function appendPdfPage(
  output: PDFDocument,
  sourcePage: ReturnType<PDFDocument["getPages"]>[number],
  settings: PdfSettings,
): Promise<void> {
  const sourceWidth = sourcePage.getWidth();
  const sourceHeight = sourcePage.getHeight();
  const page = getPageDimensions(settings, sourceWidth, sourceHeight);
  const pageWidth = page.width * MM_TO_POINTS;
  const pageHeight = page.height * MM_TO_POINTS;
  const targetPage = output.addPage([pageWidth, pageHeight]);
  const embeddedPage = await output.embedPage(sourcePage);
  const placement = calculateImagePlacement(
    pageWidth,
    pageHeight,
    settings.marginMm * MM_TO_POINTS,
    sourceWidth,
    sourceHeight,
  );

  targetPage.drawPage(embeddedPage, {
    x: placement.x,
    y: placement.y,
    width: placement.width,
    height: placement.height,
  });
}

export async function createPdfBuffer(
  items: PdfDocumentInput[],
  settings: PdfSettings,
  onProgress?: (progress: number) => void,
  pdfSources: PdfSourceInput[] = [],
): Promise<ArrayBuffer> {
  if (items.length === 0) {
    throw new Error("Belum ada file untuk dibuat jadi PDF.");
  }

  const output = await PDFDocument.create();
  const pageSettings = normalizedSettings(settings);
  const sourceDocuments = new Map<string, PDFDocument>();
  const sourceData = new Map(pdfSources.map((source) => [source.id, source.data]));

  for (const [index, item] of items.entries()) {
    if (item.kind === "pdf-page") {
      let sourceDocument = sourceDocuments.get(item.sourceId);
      if (!sourceDocument) {
        const data = sourceData.get(item.sourceId);
        if (!data) throw new Error("Sumber halaman PDF tidak ditemukan.");
        sourceDocument = await PDFDocument.load(data);
        sourceDocuments.set(item.sourceId, sourceDocument);
      }

      const sourcePage = sourceDocument.getPages()[item.pageIndex];
      if (!sourcePage) throw new Error("Halaman PDF tidak ditemukan.");
      await appendPdfPage(output, sourcePage, pageSettings);
    } else if (item.kind === "pdf") {
      const sourceDocument = await PDFDocument.load(item.data);
      for (const sourcePage of sourceDocument.getPages()) {
        await appendPdfPage(output, sourcePage, pageSettings);
      }
    } else {
      const imageDocument = await PDFDocument.load(createImagePageBuffer(item, pageSettings));
      const [imagePage] = await output.copyPages(imageDocument, [0]);
      output.addPage(imagePage);
    }

    onProgress?.(Math.round(((index + 1) / items.length) * 100));
  }

  const bytes = await output.save();
  return new Uint8Array(bytes).buffer;
}
