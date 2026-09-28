export function sanitizePdfFileName(fileName: string): string {
  const sanitized = fileName
    .trim()
    .replace(/\.pdf$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
    .trim()
    .replace(/[. ]+$/g, "");

  return sanitized || "Merged_Images";
}
