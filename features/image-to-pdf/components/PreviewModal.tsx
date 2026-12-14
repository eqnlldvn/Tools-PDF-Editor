"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import type { EditorPage, ImageItem } from "../types";
import { PdfPageThumbnail } from "./PdfPageThumbnail";

export type PreviewTarget = ImageItem | EditorPage;

interface PreviewModalProps {
  image: PreviewTarget;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

export function PreviewModal({ image, onClose, onPrevious, onNext }: PreviewModalProps) {
  const isEditorPage = "sourcePageIndex" in image;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#14243d]/70 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={`Preview ${image.name}`} onClick={onClose}>
      <div className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl bg-[#101d31] p-2 shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <button type="button" onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-[#101d31]/70 p-2 text-white transition hover:bg-[#101d31]" aria-label="Tutup preview"><X size={18} /></button>
{onPrevious ? <button type="button" onClick={onPrevious} className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-[#101d31]/70 p-2 text-white transition hover:bg-[#101d31]" aria-label="Sebelumnya"><ChevronLeft size={22} /></button> : null}
{onNext ? <button type="button" onClick={onNext} className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-[#101d31]/70 p-2 text-white transition hover:bg-[#101d31]" aria-label="Berikutnya"><ChevronRight size={22} /></button> : null}
        {image.kind === "pdf" ? isEditorPage ? (
          <div className="flex h-[80vh] w-[min(85vw,900px)] items-center justify-center rounded-xl bg-surface">
            <PdfPageThumbnail previewUrl={image.previewUrl} pageIndex={image.sourcePageIndex ?? 0} maxWidth={1200} maxHeight={1200} />
          </div>
        ) : <iframe src={image.previewUrl} title={`Preview ${image.name}`} className="h-[80vh] w-[min(85vw,900px)] rounded-xl bg-surface" /> : <Image src={image.previewUrl} alt={image.name} width={image.width ?? 1200} height={image.height ?? 800} unoptimized className="max-h-[calc(90vh-1rem)] max-w-full rounded-xl object-contain" />}
        <p className="absolute bottom-4 left-4 max-w-[calc(100%-5rem)] truncate rounded-full bg-[#101d31]/75 px-3 py-1.5 text-xs font-semibold text-white">{image.name}</p>
      </div>
    </div>
  );
}
