"use client";

import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { Code2, FileStack, LockKeyhole, Pencil, Sparkles, Zap } from "lucide-react";
import { useImageStore } from "../store/useImageStore";
import { ActionToolbar } from "./ActionToolbar";
import { DropzoneArea } from "./DropzoneArea";
import { ImageGrid } from "./ImageGrid";
import { PageEditor } from "./PageEditor";
import { PdfSettingsPanel } from "./PdfSettingsPanel";
import { PreviewModal, type PreviewTarget } from "./PreviewModal";
import { ProgressOverlay } from "./ProgressOverlay";

export function ImageToPdfApp() {
  const [previewImage, setPreviewImage] = useState<PreviewTarget | null>(null);
  const images = useImageStore((state) => state.images);
  const isPageEditor = useImageStore((state) => state.isPageEditor);
  const enterPageEditor = useImageStore((state) => state.enterPageEditor);
  const exitPageEditor = useImageStore((state) => state.exitPageEditor);

  return (
    <main className="app-shell">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1e3151] text-white shadow-[0_9px_20px_rgba(30,49,81,0.18)]"><FileStack size={21} /></div>
            <div><p className="text-base font-black tracking-tight text-[#1e3151]">pharita<span className="text-[#3867ff]">.</span></p><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8797ad]">Image to PDF</p></div>
          </div>
          <div className="hidden items-center gap-5 text-xs font-semibold text-[#71819a] sm:flex"><span className="inline-flex items-center gap-1.5"><LockKeyhole size={13} className="text-[#4ab99f]" /> Private by design</span><span className="inline-flex items-center gap-1.5"><Code2 size={14} /> Local processing</span></div>
        </header>

        <section className="mb-8 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/65 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.17em] text-[#3867ff] shadow-sm"><Sparkles size={13} /> Simple. Focused. Yours.</div>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.05] tracking-[-0.045em] text-[#1b2b45] sm:text-6xl">Dari gambar,<br /><span className="text-[#3867ff]">jadi satu cerita.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#71819a] sm:text-base">Gabungkan foto dan dokumen visual menjadi PDF yang siap dibagikan. Cepat, privat, dan tanpa mengunggah file ke server.</p>
        </section>

        <DropzoneArea />

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="glass-panel rounded-[28px] p-4 sm:p-6">
             <div className="mb-5 flex items-start justify-between gap-4"><div><div className="flex items-center gap-2"><h2 className="text-lg font-bold tracking-tight text-[#263853]">{isPageEditor ? "Editor halaman" : "Susunan file"}</h2><span className="rounded-full bg-[#eaf0ff] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#3867ff]">{isPageEditor ? "Swap mode" : "Editor"}</span></div><p className="mt-1 text-xs text-[#8998ac]">{isPageEditor ? "Seret halaman ke halaman lain untuk menukar posisinya." : "Atur urutan gambar dan PDF sebelum digabungkan."}</p></div><div className="flex items-center gap-2"><button type="button" onClick={isPageEditor ? exitPageEditor : enterPageEditor} disabled={images.length === 0} className="inline-flex items-center gap-1.5 rounded-xl border border-[#dbe4f3] bg-white/80 px-3 py-2 text-[11px] font-bold text-[#3867ff] transition hover:border-[#aebff0] hover:bg-[#f5f7ff] disabled:cursor-not-allowed disabled:opacity-45"><Pencil size={13} />{isPageEditor ? "Kembali ke file" : "Edit halaman"}</button><div className="hidden rounded-xl bg-[#f0f8f6] p-2 text-[#3aa88b] sm:block"><Zap size={17} /></div></div></div>
              {isPageEditor ? <PageEditor onPreview={setPreviewImage} /> : <ImageGrid onPreview={setPreviewImage} />}
            <div className="mt-5 border-t border-[#e8edf4] pt-5"><ActionToolbar /></div>
          </section>
          <aside className="glass-panel h-fit rounded-[28px] p-5 sm:p-6"><div className="mb-6"><h2 className="text-lg font-bold tracking-tight text-[#263853]">Pengaturan PDF</h2><p className="mt-1 text-xs text-[#8998ac]">Sesuaikan hasil akhir dokumenmu.</p></div><PdfSettingsPanel /></aside>
        </div>

        <footer className="flex flex-col items-center justify-between gap-3 py-8 text-[11px] text-[#91a0b3] sm:flex-row"><span>File diproses langsung di browser kamu.</span><span>Made for visual thinkers.</span></footer>
      </div>
      <Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: "14px", background: "#1e3151", color: "#fff", fontSize: "13px", fontWeight: 600 } }} />
      <ProgressOverlay />
      {previewImage ? <PreviewModal image={previewImage} onClose={() => setPreviewImage(null)} /> : null}
    </main>
  );
}
