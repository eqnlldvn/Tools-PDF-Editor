"use client";

import { FileSliders, FileText, Info, LayoutTemplate, Maximize, RectangleHorizontal, RectangleVertical, SlidersHorizontal } from "lucide-react";
import { useImageStore } from "../store/useImageStore";
import type { PageOrientation } from "../types";

const orientations: { value: PageOrientation; label: string; icon: typeof RectangleVertical }[] = [
  { value: "portrait", label: "Portrait", icon: RectangleVertical },
  { value: "landscape", label: "Landscape", icon: RectangleHorizontal },
  { value: "auto", label: "Auto", icon: Maximize },
];

export function PdfSettingsPanel() {
  const settings = useImageStore((state) => state.settings);
  const updateSettings = useImageStore((state) => state.updateSettings);

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2"><FileText size={16} className="text-accent-ink" /><label htmlFor="pdf-file-name" className="text-sm font-bold text-ink-strong">Nama file PDF</label></div>
        <div className="flex items-center rounded-xl border border-line bg-surface/60 px-3 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-[#3867ff]/10">
          <input id="pdf-file-name" type="text" value={settings.fileName} onChange={(event) => updateSettings({ fileName: event.target.value })} placeholder="Merged_Images" maxLength={100} className="min-w-0 flex-1 bg-transparent py-3 text-sm font-semibold text-ink-strong outline-none placeholder:text-ink-muted" />
          <span className="text-xs font-bold text-ink-muted">.pdf</span>
        </div>
        <p className="mt-1.5 text-[10px] text-ink-muted">Karakter yang tidak valid akan dibersihkan otomatis.</p>
      </div>
      <div>
        <div className="mb-3 flex items-center gap-2"><LayoutTemplate size={16} className="text-accent-ink" /><h3 className="text-sm font-bold text-ink-strong">Ukuran halaman</h3></div>
        <div className="rounded-xl border border-accent bg-accent-soft px-3 py-3 text-accent-ink"><span className="block text-xs font-bold">A4</span><span className="mt-1 block text-[10px] leading-4 opacity-80">210 × 297 mm · semua halaman disamakan ukurannya</span></div>
      </div>
      <div>
        <div className="mb-3 flex items-center gap-2"><FileSliders size={16} className="text-accent-ink" /><h3 className="text-sm font-bold text-ink-strong">Orientasi</h3></div>
        <div className="grid grid-cols-3 gap-2">
          {orientations.map((item) => { const Icon = item.icon; return <button key={item.value} type="button" onClick={() => updateSettings({ orientation: item.value })} className={`flex flex-col items-center gap-1.5 rounded-xl border py-3 text-[10px] font-bold transition ${settings.orientation === item.value ? "border-accent bg-accent-soft text-accent-ink" : "border-line bg-surface/50 text-ink-muted hover:border-line-strong"}`}><Icon size={18} /><span>{item.label}</span></button>; })}
        </div>
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><SlidersHorizontal size={16} className="text-accent-ink" /><h3 className="text-sm font-bold text-ink-strong">Margin</h3></div><span className="rounded-md bg-accent-soft px-2 py-1 text-[11px] font-bold text-accent-ink">{settings.marginMm} mm</span></div>
        <input aria-label="Margin halaman" type="range" min="0" max="30" step="1" value={settings.marginMm} onChange={(event) => updateSettings({ marginMm: Number(event.target.value) })} className="range-blue h-1.5 w-full cursor-pointer" />
        <div className="mt-1 flex justify-between text-[10px] text-ink-muted"><span>Tanpa margin</span><span>30 mm</span></div>
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><SlidersHorizontal size={16} className="text-accent-ink" /><h3 className="text-sm font-bold text-ink-strong">Kualitas gambar</h3></div><span className="rounded-md bg-accent-soft px-2 py-1 text-[11px] font-bold text-accent-ink">{Math.round(settings.imageQuality * 100)}%</span></div>
        <input aria-label="Kualitas gambar" type="range" min="0.1" max="1" step="0.05" value={settings.imageQuality} onChange={(event) => updateSettings({ imageQuality: Number(event.target.value) })} className="range-blue h-1.5 w-full cursor-pointer" />
        <div className="mt-1 flex justify-between text-[10px] text-ink-muted"><span>File ringan</span><span>Detail maksimal</span></div>
      </div>
      <div className="flex gap-2 rounded-xl bg-surface-muted p-3 text-[11px] leading-5 text-ink-muted"><Info size={15} className="mt-0.5 shrink-0 text-accent-ink" /> Gambar selalu ditaruh di tengah halaman dengan rasio aslinya.</div>
    </div>
  );
}
