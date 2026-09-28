import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PreviewModal } from "@/features/image-to-pdf/components/PreviewModal";

describe("preview modal", () => {
  it("shows an image preview and closes when requested", () => {
    const onClose = vi.fn();

    render(
      <PreviewModal
        image={{
          id: "image-1",
          file: new File([], "photo.jpg", { type: "image/jpeg" }),
          kind: "image",
          previewUrl: "blob:image-1",
          name: "photo.jpg",
          sizeKB: 10,
          width: 1200,
          height: 800,
          isCompressing: false,
        }}
        onClose={onClose}
      />,
    );

    expect(screen.getByRole("dialog", { name: "Preview photo.jpg" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "photo.jpg" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tutup preview" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
