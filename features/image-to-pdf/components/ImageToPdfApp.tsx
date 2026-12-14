"use client";

import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { Code2, FileStack, LockKeyhole, Pencil, Zap } from "lucide-react";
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
  const editorPages = useImageStore((state) => state.editorPages);
  const isPageEditor = useImageStore((state) => state.isPageEditor);
  const enterPageEditor = useImageStore((state) => state.enterPageEditor);
  const previewItems = isPageEditor ? editorPages : images;
  const previewIndex = previewItems.findIndex((item) => item.id === previewImage?.id);
  const hasPrevious = previewIndex > 0;
  const hasNext = previewIndex >= 0 && previewIndex < previewItems.length - 1;
  const exitPageEditor = useImageStore((state) => state.exitPageEditor);

  return (
    <main className="app-shell">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1e3151] text-white shadow-[0_9px_20px_rgba(30,49,81,0.18)]"><FileStack size={21} /></div>
            <div><p className="text-base font-black tracking-tight text-ink-strong">pharita<span className="text-accent-ink">.</span></p><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-ink-muted">Image to PDF</p></div>
          </div>
          <div className="hidden items-center gap-5 text-xs font-semibold text-ink-muted sm:flex"><span className="inline-flex items-center gap-1.5"><LockKeyhole size={13} className="text-success" /> Privat di perangkatmu</span><span className="inline-flex items-center gap-1.5"><Code2 size={14} /> Diproses lokal</span></div>
        </header>

        <section className="mb-8 max-w-3xl">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] text-ink-strong sm:text-6xl">Dari gambar,<br /><span className="text-accent-ink">jadi satu cerita.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-ink-muted sm:text-base">Gabungkan foto dan dokumen jadi satu PDF yang siap dibagikan. Cepat, privat, dan tanpa diunggah ke server.</p>
        </section>

        <DropzoneArea />

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="surface-panel rounded-[28px] p-4 sm:p-6">
             <div className="mb-5 flex items-start justify-between gap-4"><div><div className="flex items-center gap-2"><h2 className="text-lg font-bold tracking-tight text-ink-strong">{isPageEditor ? "Editor halaman" : "Susunan file"}</h2><span className="rounded-full bg-accent-soft px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-accent-ink">{isPageEditor ? "Mode tukar" : "Editor"}</span></div><p className="mt-1 text-xs text-ink-muted">{isPageEditor ? "Seret halaman ke halaman lain untuk menukar posisinya." : "Atur urutan gambar dan PDF sebelum digabungkan."}</p></div><div className="flex items-center gap-2"><button type="button" onClick={isPageEditor ? exitPageEditor : enterPageEditor} disabled={images.length === 0} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-line bg-surface/80 px-3 py-2 text-[11px] font-bold text-accent-ink transition hover:border-line-strong hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-45"><Pencil size={13} />{isPageEditor ? "Kembali ke file" : "Edit halaman"}</button><div className="hidden rounded-xl bg-success-soft p-2 text-success sm:block"><Zap size={17} /></div></div></div>
              {isPageEditor ? <PageEditor onPreview={setPreviewImage} /> : <ImageGrid onPreview={setPreviewImage} />}
            <div className="mt-5 border-t border-line pt-5"><ActionToolbar /></div>
          </section>
          <aside className="surface-panel h-fit rounded-[28px] p-5 sm:p-6"><div className="mb-6"><h2 className="text-lg font-bold tracking-tight text-ink-strong">Pengaturan PDF</h2><p className="mt-1 text-xs text-ink-muted">Sesuaikan hasil akhir dokumenmu.</p></div><PdfSettingsPanel /></aside>
        </div>

        <footer className="flex flex-col items-center justify-between gap-3 py-8 text-[11px] text-ink-muted sm:flex-row"><span>File diproses langsung di browser kamu.</span><span>Dibuat supaya urusan dokumenmu lebih ringan.</span></footer>
      </div>
      <Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: "14px", background: "#1e3151", color: "#fff", fontSize: "13px", fontWeight: 600 } }} />
      <ProgressOverlay />
      {previewImage ? <PreviewModal image={previewImage} onClose={() => setPreviewImage(null)} onPrevious={hasPrevious ? () => setPreviewImage(previewItems[previewIndex - 1]) : undefined} onNext={hasNext ? () => setPreviewImage(previewItems[previewIndex + 1]) : undefined} /> : null}
    </main>
  );
}
