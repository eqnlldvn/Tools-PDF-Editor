import { describe, expect, it } from "vitest";
import { calculateImagePlacement, getPageDimensions } from "@/features/image-to-pdf/utils/pdfUtils";
import { DEFAULT_PDF_SETTINGS } from "@/features/image-to-pdf/types";

describe("PDF layout utilities", () => {
  it("fits a landscape image inside a portrait A4 page without distortion", () => {
    const page = getPageDimensions(DEFAULT_PDF_SETTINGS, 1600, 900);
    const placement = calculateImagePlacement(page.width, page.height, 8, 1600, 900);

    expect(page.width).toBe(210);
    expect(page.height).toBe(297);
    expect(placement.width / placement.height).toBeCloseTo(1600 / 900, 5);
    expect(placement.x).toBeCloseTo(8, 5);
    expect(placement.y).toBeGreaterThan(8);
  });

  it("rotates fixed page dimensions for landscape orientation", () => {
    const page = getPageDimensions({ ...DEFAULT_PDF_SETTINGS, orientation: "landscape" }, 800, 1200);
    expect(page.width).toBe(297);
    expect(page.height).toBe(210);
    expect(page.orientation).toBe("landscape");
  });

  it("uses the image ratio in auto page mode", () => {
    const page = getPageDimensions({ ...DEFAULT_PDF_SETTINGS, pageSize: "auto", orientation: "auto" }, 1200, 800);
    expect(page.orientation).toBe("landscape");
    expect(page.width / page.height).toBeCloseTo(1200 / 800, 5);
  });

  it("keeps portrait images portrait in auto page mode", () => {
    const page = getPageDimensions({ ...DEFAULT_PDF_SETTINGS, pageSize: "auto", orientation: "auto" }, 800, 1200);
    expect(page.orientation).toBe("portrait");
    expect(page.width / page.height).toBeCloseTo(800 / 1200, 5);
  });
});
