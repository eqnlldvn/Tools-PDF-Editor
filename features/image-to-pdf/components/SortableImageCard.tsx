"use client";

import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import { FileText, GripVertical, ImageIcon, LoaderCircle, Maximize2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useSortable } from "@dnd-kit/sortable";
import type { ImageItem } from "../types";
import { formatFileSize } from "../utils/fileValidation";

interface SortableImageCardProps {
  image: ImageItem;
  index: number;
  onPreview: (image: ImageItem) => void;
  onRemove: (id: string) => void;
}

export function SortableImageCard({ image, index, onPreview, onRemove }: SortableImageCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id });

  return (
    <motion.article
      ref={setNodeRef}
      layout
      style={{ transform: CSS.Transform.toString(transform), transition }}
      animate={{ opacity: isDragging ? 0.65 : 1, scale: isDragging ? 1.02 : 1 }}
      className={`group relative flex items-center gap-3 rounded-2xl border bg-surface/80 p-2.5 shadow-[0_7px_20px_rgba(54,78,113,0.06)] transition-shadow ${isDragging ? "z-10 border-accent shadow-[0_18px_35px_rgba(56,103,255,0.2)]" : "border-line"}`}
    >
      <button
        type="button"
        aria-label={`Geser ${image.name}`}
        className="touch-none cursor-grab rounded-lg p-1.5 text-ink-faint transition hover:bg-surface-muted hover:text-ink-muted active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={19} />
      </button>
      <button
        type="button"
        onClick={() => onPreview(image)}
        className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-surface-muted"
        aria-label={`Lihat preview ${image.name}`}
      >
        {image.kind === "pdf" ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-1 bg-danger-soft text-danger-ink"><FileText size={25} /><span className="text-[9px] font-black tracking-wider">PDF</span></span>
        ) : (
          <Image src={image.previewUrl} alt="" width={68} height={68} unoptimized className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-[#14243d]/45 text-white opacity-0 transition group-hover:opacity-100">
          <Maximize2 size={16} />
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-accent-soft px-1 text-[10px] font-bold tabular-nums text-accent-ink">{String(index + 1).padStart(2, "0")}</span>
          <p className="truncate text-sm font-bold text-ink-strong" title={image.name}>{image.name}</p>
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-ink-muted">
          <span>{formatFileSize(image.sizeKB * 1024)}</span>
          {image.kind === "pdf" ? <><span className="h-1 w-1 rounded-full bg-ink-faint" /><span>{image.pageCount ?? 0} halaman</span></> : image.width && image.height ? <><span className="h-1 w-1 rounded-full bg-ink-faint" /><span>{image.width} × {image.height}</span></> : null}
        </div>
        {image.isCompressing ? (
          <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-accent-ink"><LoaderCircle className="animate-spin" size={12} /> Sedang mengoptimalkan gambar...</div>
        ) : (
          <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-success-ink">{image.kind === "pdf" ? <FileText size={12} /> : <ImageIcon size={12} />} {image.kind === "pdf" ? "PDF siap digabung" : "Siap diproses"}</div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onRemove(image.id)}
        className="rounded-xl p-2 text-ink-faint opacity-100 transition hover:bg-danger-soft hover:text-danger sm:opacity-0 sm:group-hover:opacity-100"
        aria-label={`Hapus ${image.name}`}
      >
        <Trash2 size={17} />
      </button>
    </motion.article>
  );
}
