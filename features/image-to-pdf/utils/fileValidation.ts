export const ACCEPTED_FILE_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
} as const;

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
export const MAX_FILE_COUNT = 50;
export const COMPRESSION_THRESHOLD_BYTES = 3 * 1024 * 1024;

function getExtension(file: File): string {
  return file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
}

export function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || getExtension(file) === ".pdf";
}

export function isSupportedImage(file: File): boolean {
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    [".jpg", ".jpeg", ".png", ".webp"].includes(getExtension(file));
}

export function validateFile(file: File): string | null {
  if (!isPdfFile(file) && !isSupportedImage(file)) {
    return "Format yang didukung: JPEG, PNG, WebP, atau PDF.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Ukuran maksimal setiap gambar adalah 25 MB.";
  }

  return null;
}

export function getImageMimeType(file: File): "image/jpeg" | "image/png" | "image/webp" {
  if (file.type === "image/png" || getExtension(file) === ".png") return "image/png";
  if (file.type === "image/webp" || getExtension(file) === ".webp") return "image/webp";
  return "image/jpeg";
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
