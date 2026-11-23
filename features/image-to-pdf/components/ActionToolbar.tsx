"use client";

import { Eraser, FileDown, LoaderCircle, Sparkles } from "lucide-react";
import { toast } from "react-hot-toast";
import { useImageStore } from "../store/useImageStore";
import { usePdfConverter } from "../hooks/usePdfConverter";

export function ActionToolbar() {
  const images = useImageStore((state) => state.images);
  const editorPages = useImageStore((state) => state.editorPages);
  const isPageEditor = useImageStore((state) => state.isPageEditor);
  const isConverting = useImageStore((state) => state.isConverting);
  const clearAll = useImageStore((state) => state.clearAll);
  const { convert } = usePdfConverter();

  function handleClear() {
    if (images.length === 0) {
      toast.error("Tidak ada file yang perlu dibersihkan.");
      return;
    }
    clearAll();
    toast.success("Semua file sudah dibersihkan.");
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
       <div className="flex items-center gap-2 text-xs text-ink-muted"><span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-accent-soft px-2 font-bold tabular-nums text-accent-ink">{isPageEditor ? editorPages.length : images.length}</span> {isPageEditor ? "halaman" : "file"} dalam dokumen</div>
      <div className="flex gap-2">
        <button type="button" onClick={handleClear} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-surface/70 px-4 py-2.5 text-xs font-bold text-ink-muted transition hover:border-danger-line hover:bg-danger-soft hover:text-danger-ink sm:flex-none"><Eraser size={15} /> Bersihkan</button>
         <button type="button" onClick={convert} disabled={isConverting || (isPageEditor ? editorPages.length === 0 : images.length === 0)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3867ff] px-5 py-2.5 text-xs font-bold text-white shadow-[0_9px_22px_rgba(56,103,255,0.25)] transition hover:-translate-y-0.5 hover:bg-[#2e56e0] disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none">{isConverting ? <LoaderCircle className="animate-spin" size={15} /> : <FileDown size={15} />} Buat PDF <Sparkles size={13} className="opacity-70" /></button>
      </div>
    </div>
  );
}
