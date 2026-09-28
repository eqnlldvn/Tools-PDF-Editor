import { describe, expect, it } from "vitest";
import { sanitizePdfFileName } from "@/features/image-to-pdf/utils/fileName";

describe("PDF file name sanitization", () => {
  it("removes the extension and invalid file name characters", () => {
    expect(sanitizePdfFileName(" Laporan: Foto/Final?.pdf ")).toBe("Laporan FotoFinal");
  });

  it("uses a default name for empty input", () => {
    expect(sanitizePdfFileName("....")).toBe("Merged_Images");
  });
});
