export type PageSize = "a4" | "letter" | "auto";
export type PageOrientation = "portrait" | "landscape" | "auto";
export type DocumentKind = "image" | "pdf";

export interface ImageItem {
  id: string;
  file: File;
  kind: DocumentKind;
  previewUrl: string;
  compressedFile?: File;
  name: string;
  sizeKB: number;
  width?: number;
  height?: number;
  pageCount?: number;
  isCompressing: boolean;
}

export interface EditorPage {
  id: string;
  kind: DocumentKind;
  file: File;
  compressedFile?: File;
  previewUrl: string;
  name: string;
  sizeKB: number;
  width?: number;
  height?: number;
  sourceId: string;
  originalSourceId: string;
  sourcePageIndex?: number;
  isCompressing: boolean;
  ownsPreviewUrl?: boolean;
}

export interface PdfSettings {
  fileName: string;
  pageSize: PageSize;
  orientation: PageOrientation;
  marginMm: number;
  imageQuality: number;
}

export interface ImageStore {
  images: ImageItem[];
  editorPages: EditorPage[];
  isPageEditor: boolean;
  settings: PdfSettings;
  isConverting: boolean;
  conversionProgress: number;
  addImages: (files: File[]) => Promise<string[]>;
  updateImage: (id: string, patch: Partial<ImageItem>) => void;
  removeImage: (id: string) => void;
  reorderImages: (activeId: string, overId: string) => void;
  enterPageEditor: () => void;
  exitPageEditor: () => void;
  reorderEditorPages: (activeId: string, overId: string) => void;
  removeEditorPage: (id: string) => void;
  replaceEditorPage: (id: string, file: File, metadata: Pick<EditorPage, "name" | "sizeKB" | "width" | "height">) => void;
  replaceEditorPageWithPdf: (id: string, file: File, pageCount: number) => void;
  clearAll: () => void;
  updateSettings: (settings: Partial<PdfSettings>) => void;
  setConverting: (state: boolean) => void;
  setProgress: (percent: number) => void;
}

export interface PdfImageInput {
  kind: "image";
  dataUrl: string;
  width: number;
  height: number;
  mimeType: string;
}

export interface PdfFileInput {
  kind: "pdf";
  data: ArrayBuffer;
  pageCount: number;
}

export interface PdfPageInput {
  kind: "pdf-page";
  sourceId: string;
  pageIndex: number;
}

export interface PdfSourceInput {
  id: string;
  data: ArrayBuffer;
}

export type PdfDocumentInput = PdfImageInput | PdfFileInput | PdfPageInput;

export interface PdfWorkerRequest {
  items: PdfDocumentInput[];
  pdfSources?: PdfSourceInput[];
  settings: PdfSettings;
}

export type PdfWorkerResponse =
  | { type: "progress"; progress: number }
  | { type: "complete"; buffer: ArrayBuffer }
  | { type: "error"; message: string };

export const DEFAULT_PDF_SETTINGS: PdfSettings = {
  fileName: "Merged_Images",
  pageSize: "a4",
  orientation: "portrait",
  marginMm: 8,
  imageQuality: 0.82,
};
