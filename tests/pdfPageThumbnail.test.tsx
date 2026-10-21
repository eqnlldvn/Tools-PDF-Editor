import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PdfPageThumbnail } from "@/features/image-to-pdf/components/PdfPageThumbnail";

const pdfjsMock = vi.hoisted(() => {
  const renderTask = {
    promise: Promise.resolve(),
    cancel: vi.fn(),
  };
  const page = {
    getViewport: vi.fn(() => ({ width: 100, height: 200 })),
    render: vi.fn(() => renderTask),
  };
  const loadingTask = {
    promise: Promise.resolve({
      getPage: vi.fn().mockResolvedValue(page),
    }),
    destroy: vi.fn().mockResolvedValue(undefined),
  };

  return {
    GlobalWorkerOptions: {},
    getDocument: vi.fn(() => loadingTask),
    loadingTask,
    page,
    renderTask,
  };
});

vi.mock("pdfjs-dist", () => pdfjsMock);

describe("PDF page thumbnail", () => {
  it("cancels an active render and destroys the loading task on unmount", async () => {
    const { unmount } = render(
      <PdfPageThumbnail previewUrl="blob:replacement" pageIndex={0} />,
    );

    await waitFor(() => expect(pdfjsMock.page.render).toHaveBeenCalled());
    unmount();

    expect(pdfjsMock.renderTask.cancel).toHaveBeenCalled();
    expect(pdfjsMock.loadingTask.destroy).toHaveBeenCalled();
  });
});
