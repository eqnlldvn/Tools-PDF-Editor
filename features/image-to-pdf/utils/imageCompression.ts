import imageCompression from "browser-image-compression";
import { COMPRESSION_THRESHOLD_BYTES } from "./fileValidation";

export async function compressImage(file: File, quality: number): Promise<File> {
  if (file.size <= COMPRESSION_THRESHOLD_BYTES) {
    return file;
  }

  return imageCompression(file, {
    maxSizeMB: 3,
    maxWidthOrHeight: 2800,
    initialQuality: quality,
    useWebWorker: true,
    fileType: file.type,
  });
}

export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Kami tidak bisa membaca ${file.name}. Coba file lain ya.`));
    };
    image.src = url;
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Ada masalah saat membaca ${file.name}.`));
    reader.readAsDataURL(file);
  });
}
