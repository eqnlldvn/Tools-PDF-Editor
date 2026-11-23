"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { sortableKeyboardCoordinates, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Images, MousePointer2 } from "lucide-react";
import { motion } from "framer-motion";
import { useImageStore } from "../store/useImageStore";
import type { ImageItem } from "../types";
import { SortableImageCard } from "./SortableImageCard";

interface ImageGridProps {
  onPreview: (image: ImageItem) => void;
}

export function ImageGrid({ onPreview }: ImageGridProps) {
  const images = useImageStore((state) => state.images);
  const removeImage = useImageStore((state) => state.removeImage);
  const reorderImages = useImageStore((state) => state.reorderImages);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    if (event.over) reorderImages(String(event.active.id), String(event.over.id));
  }

  if (images.length === 0) {
    return (
      <div className="flex min-h-[250px] flex-col items-center justify-center rounded-[24px] border border-dashed border-line-strong bg-surface/40 px-6 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-ink-faint"><Images size={22} /></div>
        <p className="text-sm font-bold text-ink-muted">Belum ada file</p>
        <p className="mt-1 max-w-xs text-xs leading-5 text-ink-muted">Gambar atau PDF yang kamu tambahkan akan muncul di sini. Urutannya bisa kamu atur sesuka hati.</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={images.map((image) => image.id)} strategy={verticalListSortingStrategy}>
        <motion.div layout className="soft-scrollbar grid max-h-[550px] gap-2 overflow-y-auto pr-1">
          {images.map((image, index) => <SortableImageCard key={image.id} image={image} index={index} onPreview={onPreview} onRemove={removeImage} />)}
        </motion.div>
      </SortableContext>
      <div className="mt-3 flex items-center gap-2 text-[11px] text-ink-muted"><MousePointer2 size={13} /> Seret untuk mengubah urutan, atau pakai keyboard saat item dipilih.</div>
    </DndContext>
  );
}
