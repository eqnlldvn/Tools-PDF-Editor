"use client";

import { FileImage, ImagePlus, LoaderCircle, UploadCloud } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { useImageUpload } from "../hooks/useImageUpload";
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE_BYTES } from "../utils/fileValidation";

export function DropzoneArea() {
  const { handleFiles, isUploading } = useImageUpload();
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop: handleFiles,
    accept: ACCEPTED_FILE_TYPES,
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: true,
    disabled: isUploading,
    noClick: true,
  });

  return (
    <section
      {...getRootProps()}
      data-active={isDragActive}
      className="dropzone-zone group relative overflow-hidden rounded-[28px] border-2 border-dashed border-line-strong bg-surface px-5 py-10 text-center sm:px-10 sm:py-14"
    >
      <input {...getInputProps()} />
      <div className="relative mx-auto flex max-w-xl flex-col items-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-accent-soft text-accent shadow-[0_10px_25px_rgba(56,103,255,0.12)] transition-transform duration-300 group-hover:-translate-y-1">
          {isUploading ? <LoaderCircle className="animate-spin" size={28} /> : isDragActive ? <ImagePlus size={30} /> : <UploadCloud size={29} />}
        </div>
        <h2 className="text-xl font-bold tracking-tight text-ink-strong sm:text-2xl">
          {isUploading ? "Sebentar, file kamu sedang disiapkan..." : isDragActive ? "Lepaskan di sini" : "Seret gambar atau PDF ke sini"}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">
          Gabungkan gambar dan dokumen PDF menjadi satu file yang rapi. JPEG, PNG, WebP, dan PDF hingga 25 MB per file.
        </p>
        <button
          type="button"
          onClick={open}
          disabled={isUploading}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1e3151] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(30,49,81,0.2)] transition hover:-translate-y-0.5 hover:bg-[#14243d] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FileImage size={16} />
          Pilih file dari perangkat
        </button>
      </div>
    </section>
  );
}
