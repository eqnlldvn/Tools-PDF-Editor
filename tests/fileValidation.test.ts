import { describe, expect, it } from "vitest";
import { formatFileSize, validateFile } from "@/features/image-to-pdf/utils/fileValidation";

describe("file validation", () => {
  it("accepts supported image formats", () => {
    expect(validateFile(new File(["image"], "photo.jpg", { type: "image/jpeg" }))).toBeNull();
    expect(validateFile(new File(["image"], "photo.png", { type: "image/png" }))).toBeNull();
    expect(validateFile(new File(["image"], "photo.webp", { type: "image/webp" }))).toBeNull();
    expect(validateFile(new File(["pdf"], "document.pdf", { type: "application/pdf" }))).toBeNull();
  });

  it("rejects unsupported formats", () => {
    expect(validateFile(new File(["text"], "notes.txt", { type: "text/plain" }))).toContain("JPEG");
  });

  it("formats file sizes for the interface", () => {
    expect(formatFileSize(1024)).toBe("1 KB");
    expect(formatFileSize(1024 * 1024 * 2.5)).toBe("2.5 MB");
  });
});
