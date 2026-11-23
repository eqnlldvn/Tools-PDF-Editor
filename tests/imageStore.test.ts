import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useImageStore } from "@/features/image-to-pdf/store/useImageStore";
import type { EditorPage } from "@/features/image-to-pdf/types";

const createObjectUrlDescriptor = Object.getOwnPropertyDescriptor(
  URL,
  "createObjectURL",
);
const revokeObjectUrlDescriptor = Object.getOwnPropertyDescriptor(
  URL,
  "revokeObjectURL",
);

function restoreUrlMethod(
  name: "createObjectURL" | "revokeObjectURL",
  descriptor: PropertyDescriptor | undefined,
) {
  if (descriptor) {
    Object.defineProperty(URL, name, descriptor);
  } else {
    Reflect.deleteProperty(URL, name);
  }
}

describe("page editor PDF replacement", () => {
  beforeEach(() => {
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn((file: File) => `blob:${file.name}:${Math.random()}`),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    useImageStore.setState({ images: [], editorPages: [], isPageEditor: true });
  });

  afterEach(() => {
    useImageStore.setState({
      images: [],
      editorPages: [],
      isPageEditor: false,
    });
    restoreUrlMethod("createObjectURL", createObjectUrlDescriptor);
    restoreUrlMethod("revokeObjectURL", revokeObjectUrlDescriptor);
  });

  it("replaces one page with multiple PDF pages in the same position", () => {
    const originalPage: EditorPage = {
      id: "page-2",
      kind: "image",
      file: new File(["original"], "original.jpg", { type: "image/jpeg" }),
      previewUrl: "blob:original",
      name: "original.jpg",
      sizeKB: 1,
      sourceId: "source-original",
      originalSourceId: "source-original",
      isCompressing: false,
    };
    const pagesBefore = [
      { ...originalPage, id: "page-1", name: "first.jpg" },
      originalPage,
      { ...originalPage, id: "page-3", name: "last.jpg" },
    ];
    const replacement = new File(["pdf"], "replacement.pdf", {
      type: "application/pdf",
    });

    useImageStore.setState({ editorPages: pagesBefore });
    useImageStore.getState().replaceEditorPageWithPdf("page-2", replacement, 2);

    const pagesAfter = useImageStore.getState().editorPages;
    expect(pagesAfter).toHaveLength(4);
    expect(pagesAfter.map((page) => page.name)).toEqual([
      "first.jpg",
      "replacement.pdf - Halaman 1",
      "replacement.pdf - Halaman 2",
      "last.jpg",
    ]);

    const replacementPages = pagesAfter.slice(1, 3);
    expect(replacementPages.every((page) => page.kind === "pdf")).toBe(true);
    expect(replacementPages.map((page) => page.sourcePageIndex)).toEqual([
      0, 1,
    ]);
    expect(new Set(replacementPages.map((page) => page.sourceId)).size).toBe(1);
    expect(
      replacementPages.every(
        (page) => page.originalSourceId === "source-original",
      ),
    ).toBe(true);
    expect(new Set(replacementPages.map((page) => page.previewUrl)).size).toBe(
      2,
    );

    useImageStore.getState().removeEditorPage(replacementPages[0].id);
    expect(vi.mocked(URL.revokeObjectURL)).toHaveBeenCalledWith(
      replacementPages[0].previewUrl,
    );
    expect(useImageStore.getState().editorPages).toHaveLength(3);
  });
});
