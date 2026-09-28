"use client";

import { FileImage, ImagePlus, Sparkles, UploadCloud } from "lucide-react";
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
      className="dropzone-pattern group relative overflow-hidden rounded-[28px] border-2 border-dashed border-[#cbd8ef] bg-white/55 px-5 py-10 text-center transition-all duration-300 sm:px-10 sm:py-14"
    >
      <input {...getInputProps()} />
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#dfe8ff]/80 blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <div className="pointer-events-none absolute -bottom-14 -left-8 h-32 w-32 rounded-full bg-[#d9f8f0]/80 blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <div className="relative mx-auto flex max-w-xl flex-col items-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#e9eeff] text-[#3867ff] shadow-[0_10px_25px_rgba(56,103,255,0.14)] transition-transform duration-300 group-hover:-translate-y-1">
          {isUploading ? <Sparkles className="animate-pulse" size={28} /> : isDragActive ? <ImagePlus size={30} /> : <UploadCloud size={29} />}
        </div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#6b7c98]">
          {isDragActive ? "Lepaskan di sini" : "Mulai dari gambar"}
        </p>
        <h2 className="text-xl font-bold tracking-tight text-[#1b2b45] sm:text-2xl">
          {isUploading ? "Menyiapkan file..." : "Seret gambar atau PDF ke area ini"}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#71819a]">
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
