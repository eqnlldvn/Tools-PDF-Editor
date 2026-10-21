import { describe, expect, it } from "vitest";
import { removeById, reorderById } from "@/features/image-to-pdf/utils/pageEditor";

describe("page editor ordering", () => {
  it("moves a page and shifts the pages between the old and new positions", () => {
    const pages = [{ id: "page-1" }, { id: "page-2" }, { id: "page-3" }, { id: "page-10" }];

    expect(reorderById(pages, "page-1", "page-10").map((page) => page.id)).toEqual([
      "page-2",
      "page-3",
      "page-10",
      "page-1",
    ]);
  });

  it("returns the original list when a target does not exist", () => {
    const pages = [{ id: "page-1" }, { id: "page-2" }];
    expect(reorderById(pages, "page-1", "missing")).toBe(pages);
  });

  it("returns the original list when the page is dropped on itself", () => {
    const pages = [{ id: "page-1" }, { id: "page-2" }];
    expect(reorderById(pages, "page-1", "page-1")).toBe(pages);
  });

  it("removes a page by id, including the last page", () => {
    const pages = [{ id: "page-1" }, { id: "page-2" }];

    expect(removeById(pages, "page-1")).toEqual([{ id: "page-2" }]);
    expect(removeById([{ id: "page-1" }], "page-1")).toEqual([]);
  });

  it("returns the original list when the page does not exist", () => {
    const pages = [{ id: "page-1" }, { id: "page-2" }];
    expect(removeById(pages, "missing")).toBe(pages);
  });
});
