import type { PageOrientation, PageSize, PdfSettings } from "../types";

export interface PageDimensions {
  width: number;
  height: number;
  orientation: "portrait" | "landscape";
}

const PAGE_SIZES: Record<Exclude<PageSize, "auto">, { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  letter: { width: 215.9, height: 279.4 },
};

function orientationFor(
  orientation: PageOrientation,
  imageWidth: number,
  imageHeight: number,
): "portrait" | "landscape" {
  if (orientation === "auto") {
    return imageWidth > imageHeight ? "landscape" : "portrait";
  }

  return orientation;
}

export function getPageDimensions(
  settings: PdfSettings,
  imageWidth: number,
  imageHeight: number,
): PageDimensions {
  const orientation = orientationFor(settings.orientation, imageWidth, imageHeight);

  if (settings.pageSize === "auto") {
    const longestSide = 297;
    const imageRatio = imageWidth / imageHeight;
    const width = orientation === "landscape" ? longestSide : longestSide * imageRatio;
    const height = orientation === "landscape" ? longestSide / imageRatio : longestSide;

    return { width, height, orientation };
  }

  const base = PAGE_SIZES[settings.pageSize];
  const isBaseLandscape = base.width > base.height;
  const shouldRotate = (orientation === "landscape") !== isBaseLandscape;

  return {
    width: shouldRotate ? base.height : base.width,
    height: shouldRotate ? base.width : base.height,
    orientation,
  };
}

export interface ImagePlacement {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function calculateImagePlacement(
  pageWidth: number,
  pageHeight: number,
  marginMm: number,
  imageWidth: number,
  imageHeight: number,
): ImagePlacement {
  const availableWidth = Math.max(1, pageWidth - marginMm * 2);
  const availableHeight = Math.max(1, pageHeight - marginMm * 2);
  const scale = Math.min(availableWidth / imageWidth, availableHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;

  return {
    width,
    height,
    x: (pageWidth - width) / 2,
    y: (pageHeight - height) / 2,
  };
}

export function imageFormatFromMime(mimeType: string): "JPEG" | "PNG" | "WEBP" {
  if (mimeType === "image/png") return "PNG";
  if (mimeType === "image/webp") return "WEBP";
  return "JPEG";
}
