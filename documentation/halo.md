# 🖼️➡️📄 Image to PDF Converter

Aplikasi **Single Page Application (SPA)** untuk menggabungkan banyak gambar (JPEG, PNG, WebP) dan dokumen PDF menjadi satu file PDF, dengan dukungan drag & drop upload, pengurutan halaman secara visual (drag to reorder), dan optimasi performa menggunakan Web Worker.

Dibangun dengan arsitektur **feature-based**, siap untuk skala production — bukan sekadar prototype.

---

## ✨ Fitur Utama

- **Drag & Drop Upload** — Seret banyak file sekaligus atau klik untuk memilih dari perangkat. Validasi otomatis menerima JPEG, PNG, WebP, dan PDF.
- **Visual Feedback saat Drag** — Area upload berubah warna secara interaktif saat file ditarik ke atasnya.
- **Sortable Image Gallery** — Urutkan gambar dengan drag-and-drop; urutan ini menjadi urutan halaman PDF.
- **Hapus Gambar Individual** — Tombol ikon "X" pada tiap item untuk menghapus dari daftar.
- **Kompresi Otomatis** — Gambar berukuran besar (>3MB) dikompres otomatis sebelum diproses agar performa tetap ringan.
- **Konversi ke PDF (A4)** — Gambar dan halaman PDF dinormalisasi ke A4, diskalakan secara proporsional (tanpa distorsi), dan diposisikan center di halaman.
- **Penggabungan PDF** — Halaman PDF asli tetap dipertahankan sebagai vector content agar teks tetap tajam saat digabung dengan gambar.
- **PDF Settings** — Ukuran output A4, orientasi (Portrait / Landscape / Auto), dan margin.
- **Web Worker Processing** — Proses konversi berjalan di thread terpisah agar UI tidak *freeze* saat memproses banyak gambar resolusi tinggi.
- **Progress Indicator** — Progress bar real-time saat konversi berlangsung.
- **Preview Modal** — Lihat gambar dalam ukuran penuh sebelum konversi.
- **Aksesibilitas** — Reorder gambar juga bisa dilakukan via keyboard (tidak hanya mouse/touch).
- **Notifikasi Toast** — Feedback error/success menggunakan toast modern, bukan `alert()` native.
- **Desain Responsif & Modern** — Gaya Glassmorphism/Flat UI, smooth transition saat reorder atau hapus gambar.
- **PWA Ready** *(opsional)* — Dapat di-install sebagai aplikasi dan digunakan secara offline.

---

## 🛠️ Tech Stack

| Kategori | Library |
|---|---|
| Framework | Next.js 14+ (App Router) + TypeScript (strict mode) |
| Styling | Tailwind CSS, `clsx`, `tailwind-merge` |
| State Management | Zustand |
| Upload | `react-dropzone` |
| Drag & Sort | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| PDF Generation | `jspdf`, `pdf-lib` |
| Kompresi Gambar | `browser-image-compression` |
| Notifikasi | `react-hot-toast` |
| Animasi | `framer-motion` |
| Icons | `lucide-react` |
| Testing | `vitest`, `@testing-library/react` |

---

## 📦 Instalasi

```bash
npx create-next-app@latest image-to-pdf-app --typescript --tailwind --app
cd image-to-pdf-app

# Dependencies utama
npm install react-dropzone @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities jspdf pdf-lib
npm install zustand browser-image-compression react-hot-toast framer-motion lucide-react
npm install clsx tailwind-merge

# Dev dependencies (testing)
npm install -D vitest @testing-library/react @testing-library/jest-dom @vitejs/plugin-react jsdom
```

Jalankan secara lokal:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## 🗂️ Struktur Folder

Proyek ini menggunakan **feature-based architecture** agar mudah diskalakan:

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                       # Entry point, compose semua feature
│   └── globals.css
│
├── features/
│   └── image-to-pdf/
│       ├── components/
│       │   ├── DropzoneArea.tsx       # Upload UI + validasi tipe file
│       │   ├── ImageGrid.tsx          # Container list, wraps DndContext
│       │   ├── SortableImageCard.tsx  # Item individual (thumbnail, nama, tombol hapus)
│       │   ├── PdfSettingsPanel.tsx   # Opsi page size, orientation, margin
│       │   ├── ActionToolbar.tsx      # Tombol Clear All & Convert
│       │   └── ProgressOverlay.tsx    # Progress bar saat convert
│       │
│       ├── hooks/
│       │   ├── useImageUpload.ts      # Logic validasi & compress saat upload
│       │   └── usePdfConverter.ts     # Logic trigger worker + download
│       │
│       ├── store/
│       │   └── useImageStore.ts       # Zustand store
│       │
│       ├── workers/
│       │   └── pdfGenerator.worker.ts # Web Worker: logic jsPDF dijalankan di sini
│       │
│       ├── utils/
│       │   ├── pdfUtils.ts            # Kalkulasi scaling & centering konten di A4
│       │   ├── fileValidation.ts      # Validasi tipe gambar/PDF & ukuran file
│       │   └── imageCompression.ts    # Wrapper browser-image-compression
│       │
│       └── types/
│           └── index.ts               # Interface ImageItem, PdfSettings, dll.
│
└── shared/
    ├── components/ui/                 # Button, Spinner, Toast wrapper (reusable)
    └── lib/utils.ts                   # cn() helper (clsx + tailwind-merge)
```

> **Prinsip:** setiap file punya *single responsibility*. Logic store, worker, dan UI tidak digabung dalam satu file besar.

---

## 🧠 State Management (Zustand)

```typescript
interface ImageItem {
  id: string;              // uuid, bukan index array
  file: File;
  kind: 'image' | 'pdf';
  previewUrl: string;      // object URL untuk thumbnail
  compressedFile?: File;   // hasil kompresi, dipakai saat generate PDF
  name: string;
  sizeKB: number;
  pageCount?: number;      // jumlah halaman jika kind = 'pdf'
}

interface PdfSettings {
  pageSize: 'a4';                       // semua output dinormalisasi ke A4
  orientation: 'portrait' | 'landscape' | 'auto';
  marginMm: number;        // default 0
  imageQuality: number;    // 0.1 - 1.0
}

interface ImageStore {
  images: ImageItem[];
  settings: PdfSettings;
  isConverting: boolean;
  conversionProgress: number; // 0-100

  addImages: (files: File[]) => Promise<void>;
  removeImage: (id: string) => void;
  reorderImages: (activeId: string, overId: string) => void;
  clearAll: () => void;
  updateSettings: (settings: Partial<PdfSettings>) => void;
  setConverting: (state: boolean) => void;
  setProgress: (percent: number) => void;
}
```

---

## 🧮 Logika Konversi PDF

Perhitungan scaling & centering gambar dilakukan agar **proporsi asli gambar tidak distorsi**:

1. Ambil dimensi asli gambar (`naturalWidth` / `naturalHeight`) via `Image()` atau `createImageBitmap()`. Untuk PDF, baca setiap halaman menggunakan `pdf-lib`.
2. Normalisasi semua konten ke ukuran A4 dan hitung `pageRatio` vs `imageRatio`.
   - Jika `imageRatio > pageRatio` → scale berdasarkan **lebar** (fit width).
   - Jika `imageRatio < pageRatio` → scale berdasarkan **tinggi** (fit height).
3. Hitung posisi tengah:
   - `offsetX = (pageWidth - scaledWidth) / 2`
   - `offsetY = (pageHeight - scaledHeight) / 2`
4. Tambahkan gambar ke halaman dengan `doc.addImage(...)` atau embed halaman PDF dengan `pdf-lib`, tanpa merasterisasi PDF asli.
5. Jika total ukuran file > 10MB atau jumlah file > 10, proses dijalankan di **Web Worker** agar main thread (UI) tidak *freeze*.
6. Progress dihitung per gambar: `(index + 1) / total * 100` dan dikirim ke UI via `postMessage`.
7. File PDF otomatis diunduh dengan nama `Merged_Images_[timestamp].pdf`.

---

## 🎨 UI/UX

- Gaya visual: **Glassmorphism / Flat UI**, modern dan minimalis.
- Sepenuhnya **responsif** — berfungsi baik di mobile maupun desktop.
- Animasi *enter/exit* halus saat gambar ditambah/dihapus (menggunakan `framer-motion`).
- **Empty state** menarik saat belum ada gambar diunggah.
- **Skeleton loading** saat proses kompresi gambar sedang berjalan.

---

## ✅ Fitur Tambahan (Opsional/Advance)

- [ ] Preview modal ukuran penuh sebelum konversi
- [ ] Reorder via keyboard (aksesibilitas, `KeyboardSensor` dari `@dnd-kit`)
- [ ] Persist metadata sesi ke `sessionStorage` (bukan file binary)
- [ ] PWA support (`manifest.json` + service worker dasar)
- [ ] Unit test untuk `pdfUtils.ts` dan Zustand store menggunakan Vitest

---

## 🧪 Testing

```bash
npm run test
```

Fokus pengujian:
- Validasi tipe file gambar/PDF (`fileValidation.ts`)
- Kalkulasi scaling & centering gambar (`pdfUtils.ts`)
- Normalisasi dan penggabungan halaman PDF (`pdfGenerator.ts`)
- Perilaku store: tambah, hapus, reorder, clear all (`useImageStore.ts`)

---

## 📄 Lisensi

MIT License — bebas digunakan, dimodifikasi, dan didistribusikan untuk keperluan pribadi maupun komersial.
