"use client";

import { closestCenter, DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { rectSwappingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FileText, GripVertical, ImageIcon, Images, LoaderCircle, Maximize2, Replace, RotateCcw, Trash2 } from "lucide-react";
import Image from "next/image";
import { PDFDocument } from "pdf-lib";
import { useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { useImageStore } from "../store/useImageStore";
import type { EditorPage } from "../types";
import { compressImage, getImageDimensions } from "../utils/imageCompression";
import { isPdfFile, validateFile } from "../utils/fileValidation";
import { PdfPageThumbnail } from "./PdfPageThumbnail";

function SortableEditorPage({ page, index, onPreview, onReplace, onDelete }: { page: EditorPage; index: number; onPreview: (page: EditorPage) => void; onReplace: (page: EditorPage, file: File) => void; onDelete: (page: EditorPage) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: page.id });
  const inputId = `replace-page-${page.id}`;

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group relative overflow-hidden rounded-2xl border bg-white/85 p-2 shadow-[0_7px_20px_rgba(54,78,113,0.06)] ${isDragging ? "z-10 border-[#7e9aff] shadow-[0_18px_35px_rgba(56,103,255,0.2)]" : "border-white"}`}
    >
      <div
        className="group/preview relative aspect-[3/4] cursor-zoom-in overflow-hidden rounded-xl bg-[#edf2f8]"
        role="button"
        tabIndex={0}
        aria-label={`Lihat preview halaman ${index + 1}`}
        onClick={() => onPreview(page)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onPreview(page);
          }
        }}
      >
        {page.kind === "pdf" ? (
          <PdfPageThumbnail previewUrl={page.previewUrl} pageIndex={page.sourcePageIndex ?? 0} />
        ) : (
          <Image src={page.previewUrl} alt="" fill unoptimized className="object-contain" />
        )}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#14243d]/40 text-white opacity-0 transition group-hover/preview:opacity-100"><Maximize2 size={22} /></span>
        <span className="absolute left-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#14243d]/80 px-1.5 text-[10px] font-black text-white">{index + 1}</span>
        <button
          type="button"
          aria-label={`Geser halaman ${index + 1}`}
          className="absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 text-[#526582] shadow-sm touch-none cursor-grab active:cursor-grabbing"
          onClick={(event) => event.stopPropagation()}
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </button>
      </div>
      <div className="flex items-center gap-2 px-1 pb-1 pt-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-bold text-[#263853]" title={page.name}>{page.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#8493a8]">
            {page.kind === "pdf" ? <FileText size={11} /> : <ImageIcon size={11} />}
            {page.kind === "pdf" ? "Halaman PDF" : "Gambar"}
          </p>
        </div>
        <label htmlFor={inputId} className="cursor-pointer rounded-lg p-1.5 text-[#3867ff] transition hover:bg-[#eaf0ff]" title="Ganti dengan gambar atau PDF">
          <Replace size={16} />
        </label>
        <button type="button" onClick={() => onDelete(page)} aria-label={`Hapus halaman ${index + 1}`} className="rounded-lg p-1.5 text-[#d85f6c] transition hover:bg-[#fff0f1]" title="Hapus halaman">
          <Trash2 size={16} />
        </button>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onReplace(page, file);
            event.target.value = "";
          }}
        />
      </div>
    </article>
  );
}

interface PageEditorProps {
  onPreview: (page: EditorPage) => void;
}

export function PageEditor({ onPreview }: PageEditorProps) {
  const pages = useImageStore((state) => state.editorPages);
  const swapEditorPages = useImageStore((state) => state.swapEditorPages);
  const removeEditorPage = useImageStore((state) => state.removeEditorPage);
  const replaceEditorPage = useImageStore((state) => state.replaceEditorPage);
  const replaceEditorPageWithPdf = useImageStore((state) => state.replaceEditorPageWithPdf);
  const imageQuality = useImageStore((state) => state.settings.imageQuality);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const replaceQueue = useRef(new Set<string>());

  function handleDragEnd(event: DragEndEvent) {
    if (event.over) swapEditorPages(String(event.active.id), String(event.over.id));
  }

  async function handleReplace(page: EditorPage, file: File) {
    const validationError = validateFile(file);
    if (validationError) {
      toast.error("Pilih file gambar JPEG, PNG, WebP, atau PDF.");
      return;
    }
    if (replaceQueue.current.has(page.id)) return;

    replaceQueue.current.add(page.id);
    setReplacingId(page.id);
    try {
      const pageNumber = pages.findIndex((item) => item.id === page.id) + 1;
      if (isPdfFile(file)) {
        const document = await PDFDocument.load(await file.arrayBuffer());
        const pageCount = document.getPageCount();
        if (pageCount === 0) throw new Error("PDF tidak memiliki halaman.");

        replaceEditorPageWithPdf(page.id, file, pageCount);
        toast.success(`Halaman ${pageNumber} diganti dengan ${pageCount} halaman PDF.`);
        return;
      }

      const compressedFile = await compressImage(file, imageQuality);
      const dimensions = await getImageDimensions(compressedFile);
      replaceEditorPage(page.id, compressedFile, {
        name: file.name,
        sizeKB: Math.round(compressedFile.size / 1024),
        ...dimensions,
      });
      toast.success(`Halaman ${pageNumber} diganti dengan gambar.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gambar tidak dapat diproses.");
    } finally {
      replaceQueue.current.delete(page.id);
      setReplacingId(null);
    }
  }

  function handleDelete(page: EditorPage) {
    const pageNumber = pages.findIndex((item) => item.id === page.id) + 1;
    removeEditorPage(page.id);
    toast.success(`Halaman ${pageNumber} dihapus.`);
  }

  if (pages.length === 0) {
    return (
      <div className="flex min-h-[250px] flex-col items-center justify-center rounded-[24px] border border-dashed border-[#d6e0ed] bg-white/40 px-6 text-center">
        <Images className="mb-3 text-[#8191a9]" size={27} />
        <p className="text-sm font-bold text-[#526582]">Belum ada halaman</p>
        <p className="mt-1 max-w-xs text-xs leading-5 text-[#8a99ad]">Upload gambar atau PDF untuk mulai mengedit susunan halaman.</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={pages.map((page) => page.id)} strategy={rectSwappingStrategy}>
        <div className="soft-scrollbar grid max-h-[610px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
          {pages.map((page, index) => (
            <div key={page.id} className="relative">
              <SortableEditorPage page={page} index={index} onPreview={onPreview} onReplace={handleReplace} onDelete={handleDelete} />
              {replacingId === page.id ? <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#14243d]/55 text-white"><LoaderCircle className="animate-spin" size={22} /></div> : null}
            </div>
          ))}
        </div>
      </SortableContext>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#8797ad]"><RotateCcw size={13} /> Klik halaman untuk melihat preview. Lepaskan halaman di atas halaman lain untuk menukar posisinya. Ikon gambar digunakan untuk mengganti isi halaman.</div>
    </DndContext>
  );
}
