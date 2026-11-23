"use client";

import { FileDown, LoaderCircle } from "lucide-react";
import { useImageStore } from "../store/useImageStore";

export function ProgressOverlay() {
  const isConverting = useImageStore((state) => state.isConverting);
  const progress = useImageStore((state) => state.conversionProgress);
  if (!isConverting) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243d]/25 p-5 backdrop-blur-sm">
      <div className="surface-panel w-full max-w-sm rounded-[28px] p-7 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-accent-soft text-accent"><LoaderCircle className="animate-spin" size={29} /></div>
        <h2 className="mt-5 text-xl font-bold text-ink-strong">Sebentar, PDF kamu sedang disusun</h2>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-gradient-to-r from-[#3867ff] to-[#53cbb4] transition-all duration-300" style={{ width: `${progress}%` }} /></div>
        <div className="mt-3 flex items-center justify-between text-xs font-bold text-ink-muted"><span>{progress}% selesai</span><FileDown size={15} /></div>
      </div>
    </div>
  );
}
