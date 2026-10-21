import { create } from "zustand";
import type { EditorPage, ImageItem, ImageStore } from "../types";
import { DEFAULT_PDF_SETTINGS } from "../types";
import { isPdfFile } from "../utils/fileValidation";
import { removeById, reorderById } from "../utils/pageEditor";

function createId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createEditorPages(image: ImageItem): EditorPage[] {
  if (image.kind === "pdf") {
    return Array.from({ length: image.pageCount ?? 0 }, (_, pageIndex) => ({
      id: `${image.id}:page:${pageIndex}`,
      kind: "pdf" as const,
      file: image.file,
      previewUrl: image.previewUrl,
      name: `${image.name} - Halaman ${pageIndex + 1}`,
      sizeKB: image.sizeKB,
      sourceId: image.id,
      originalSourceId: image.id,
      sourcePageIndex: pageIndex,
      isCompressing: false,
    }));
  }

  return [{
    id: `${image.id}:page:0`,
    kind: "image",
    file: image.file,
    compressedFile: image.compressedFile,
    previewUrl: image.previewUrl,
    name: image.name,
    sizeKB: image.sizeKB,
    width: image.width,
    height: image.height,
    sourceId: image.id,
    originalSourceId: image.id,
    isCompressing: image.isCompressing,
  }];
}

export const useImageStore = create<ImageStore>((set, get) => ({
  images: [],
  editorPages: [],
  isPageEditor: false,
  settings: DEFAULT_PDF_SETTINGS,
  isConverting: false,
  conversionProgress: 0,

  addImages: async (files) => {
    const newItems: ImageItem[] = files.map((file) => ({
      id: createId(),
      file,
      kind: isPdfFile(file) ? "pdf" : "image",
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      sizeKB: Math.round(file.size / 1024),
      isCompressing: true,
    }));

    set((state) => ({
      images: [...state.images, ...newItems],
      editorPages: state.isPageEditor
        ? [...state.editorPages, ...newItems.flatMap(createEditorPages)]
        : state.editorPages,
    }));
    return newItems.map((item) => item.id);
  },

  updateImage: (id, patch) => {
    set((state) => ({
      images: state.images.map((image) => (image.id === id ? { ...image, ...patch } : image)),
      editorPages: (() => {
        const image = state.images.find((item) => item.id === id);
        if (!image) return state.editorPages;

        const updatedImage = { ...image, ...patch };
        if (!state.isPageEditor) return state.editorPages;

        if (updatedImage.kind === "pdf" && patch.pageCount !== undefined) {
          return [
            ...state.editorPages.filter((page) => page.originalSourceId !== id),
            ...createEditorPages(updatedImage),
          ];
        }

        return state.editorPages.map((page) => (
          page.sourceId === id && page.originalSourceId === id
            ? {
                ...page,
                file: updatedImage.file,
                compressedFile: updatedImage.compressedFile,
                sizeKB: updatedImage.sizeKB,
                width: updatedImage.width,
                height: updatedImage.height,
                isCompressing: updatedImage.isCompressing,
              }
            : page
        ));
      })(),
    }));
  },

  removeImage: (id) => {
    const image = get().images.find((item) => item.id === id);
    if (image) URL.revokeObjectURL(image.previewUrl);
    set((state) => {
      state.editorPages
        .filter((page) => page.originalSourceId === id && page.ownsPreviewUrl)
        .forEach((page) => URL.revokeObjectURL(page.previewUrl));

      return {
        images: state.images.filter((item) => item.id !== id),
        editorPages: state.editorPages.filter((page) => page.originalSourceId !== id),
      };
    });
  },

  reorderImages: (activeId, overId) => {
    if (activeId === overId) return;
    set((state) => {
      const oldIndex = state.images.findIndex((image) => image.id === activeId);
      const newIndex = state.images.findIndex((image) => image.id === overId);
      if (oldIndex === -1 || newIndex === -1) return state;

      const nextImages = [...state.images];
      const [moved] = nextImages.splice(oldIndex, 1);
      nextImages.splice(newIndex, 0, moved);
      return { images: nextImages };
    });
  },

  enterPageEditor: () => {
    set((state) => {
      const sourceIds = new Set(state.images.map((image) => image.id));
      const currentPages = state.editorPages.filter((page) => sourceIds.has(page.originalSourceId));
      const existingSourceIds = new Set(currentPages.map((page) => page.originalSourceId));
      const newPages = state.images
        .filter((image) => !existingSourceIds.has(image.id))
        .flatMap(createEditorPages);

      return { isPageEditor: true, editorPages: [...currentPages, ...newPages] };
    });
  },

  exitPageEditor: () => set({ isPageEditor: false }),

  reorderEditorPages: (activeId, overId) => {
    if (activeId === overId) return;
    set((state) => {
      return { editorPages: reorderById(state.editorPages, activeId, overId) };
    });
  },

  removeEditorPage: (id) => {
    set((state) => {
      const page = state.editorPages.find((item) => item.id === id);
      if (!page) return state;
      if (page.ownsPreviewUrl) URL.revokeObjectURL(page.previewUrl);

      return { editorPages: removeById(state.editorPages, id) };
    });
  },

  replaceEditorPage: (id, file, metadata) => {
    const previewUrl = URL.createObjectURL(file);
    set((state) => {
      const page = state.editorPages.find((item) => item.id === id);
      if (!page) {
        URL.revokeObjectURL(previewUrl);
        return state;
      }
      if (page.ownsPreviewUrl) URL.revokeObjectURL(page.previewUrl);

      return {
        editorPages: state.editorPages.map((item) => item.id === id ? {
          ...item,
          kind: "image",
          file,
          compressedFile: undefined,
          previewUrl,
          name: metadata.name,
          sizeKB: metadata.sizeKB,
          width: metadata.width,
          height: metadata.height,
          sourceId: `${id}:replacement:${createId()}`,
          sourcePageIndex: undefined,
          isCompressing: false,
          ownsPreviewUrl: true,
        } : item),
      };
    });
  },

  replaceEditorPageWithPdf: (id, file, pageCount) => {
    set((state) => {
      const page = state.editorPages.find((item) => item.id === id);
      if (!page || pageCount <= 0) return state;
      if (page.ownsPreviewUrl) URL.revokeObjectURL(page.previewUrl);

      const sourceId = `${id}:replacement:${createId()}`;
      const replacementPages: EditorPage[] = Array.from({ length: pageCount }, (_, sourcePageIndex) => ({
        id: `${sourceId}:page:${sourcePageIndex}`,
        kind: "pdf",
        file,
        previewUrl: URL.createObjectURL(file),
        name: `${file.name} - Halaman ${sourcePageIndex + 1}`,
        sizeKB: Math.round(file.size / 1024),
        sourceId,
        originalSourceId: page.originalSourceId,
        sourcePageIndex,
        isCompressing: false,
        ownsPreviewUrl: true,
      }));

      const pageIndex = state.editorPages.findIndex((item) => item.id === id);
      return {
        editorPages: [
          ...state.editorPages.slice(0, pageIndex),
          ...replacementPages,
          ...state.editorPages.slice(pageIndex + 1),
        ],
      };
    });
  },

  clearAll: () => {
    get().images.forEach((image) => URL.revokeObjectURL(image.previewUrl));
    get().editorPages.filter((page) => page.ownsPreviewUrl).forEach((page) => URL.revokeObjectURL(page.previewUrl));
    set({ images: [], editorPages: [], conversionProgress: 0, isPageEditor: false });
  },

  updateSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),
  setConverting: (isConverting) => set({ isConverting }),
  setProgress: (conversionProgress) => set({ conversionProgress }),
}));
