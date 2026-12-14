import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { createPdfBuffer } from "@/features/image-to-pdf/utils/pdfGenerator";
import { DEFAULT_PDF_SETTINGS } from "@/features/image-to-pdf/types";

const A4_WIDTH_POINTS = (210 * 72) / 25.4;
const A4_HEIGHT_POINTS = (297 * 72) / 25.4;

describe("PDF document normalization", () => {
  it("normalizes an imported PDF page to A4 while preserving its ratio", async () => {
    const source = await PDFDocument.create();
    const sourcePage = source.addPage([400, 200]);
    sourcePage.drawRectangle({ x: 10, y: 10, width: 80, height: 40 });
    const sourceBytes = await source.save();

    const result = await createPdfBuffer(
      [{ kind: "pdf", data: new Uint8Array(sourceBytes).buffer, pageCount: 1 }],
      DEFAULT_PDF_SETTINGS,
    );
    const merged = await PDFDocument.load(result);
    const [page] = merged.getPages();

    expect(merged.getPageCount()).toBe(1);
    expect(page.getWidth()).toBeCloseTo(A4_WIDTH_POINTS, 2);
    expect(page.getHeight()).toBeCloseTo(A4_HEIGHT_POINTS, 2);
  });

  it("renders editor pages in their swapped order", async () => {
    const source = await PDFDocument.create();
    source.addPage([200, 400]).drawRectangle({ x: 10, y: 10, width: 40, height: 40 });
    source.addPage([400, 200]).drawRectangle({ x: 10, y: 10, width: 40, height: 40 });
    const sourceBytes = await source.save();

    const result = await createPdfBuffer(
      [
        { kind: "pdf-page", sourceId: "source", pageIndex: 1 },
        { kind: "pdf-page", sourceId: "source", pageIndex: 0 },
      ],
      { ...DEFAULT_PDF_SETTINGS, orientation: "auto" },
      undefined,
      [{ id: "source", data: new Uint8Array(sourceBytes).buffer }],
    );
    const merged = await PDFDocument.load(result);

    expect(merged.getPageCount()).toBe(2);
    expect(merged.getPages()[0].getWidth()).toBeCloseTo(A4_HEIGHT_POINTS, 2);
    expect(merged.getPages()[1].getWidth()).toBeCloseTo(A4_WIDTH_POINTS, 2);
  });

  it("exports multiple replacement PDF pages as separate output pages", async () => {
    const source = await PDFDocument.create();
    source.addPage([200, 200]).drawRectangle({ x: 10, y: 10, width: 40, height: 40 });
    const sourceBytes = await source.save();
    const replacement = await PDFDocument.create();
    replacement.addPage([200, 400]).drawRectangle({ x: 10, y: 10, width: 40, height: 40 });
    replacement.addPage([400, 200]).drawRectangle({ x: 10, y: 10, width: 40, height: 40 });
    const replacementBytes = await replacement.save();

    const result = await createPdfBuffer(
      [
        { kind: "pdf-page", sourceId: "original", pageIndex: 0 },
        { kind: "pdf-page", sourceId: "replacement", pageIndex: 0 },
        { kind: "pdf-page", sourceId: "replacement", pageIndex: 1 },
      ],
      DEFAULT_PDF_SETTINGS,
      undefined,
      [
        { id: "original", data: new Uint8Array(sourceBytes).buffer },
        { id: "replacement", data: new Uint8Array(replacementBytes).buffer },
      ],
    );
    const merged = await PDFDocument.load(result);

    expect(merged.getPageCount()).toBe(3);
  });
});
