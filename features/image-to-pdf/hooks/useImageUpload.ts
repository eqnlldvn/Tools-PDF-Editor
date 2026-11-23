"use client";

import { useCallback, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { toast } from "react-hot-toast";
import { useImageStore } from "../store/useImageStore";
import { compressImage, getImageDimensions } from "../utils/imageCompression";
import {
  isPdfFile,
  MAX_FILE_COUNT,
  validateFile,
} from "../utils/fileValidation";

export function useImageUpload() {
  const addImages = useImageStore((state) => state.addImages);
  const updateImage = useImageStore((state) => state.updateImage);
  const removeImage = useImageStore((state) => state.removeImage);
  const currentImages = useImageStore((state) => state.images);
  const imageQuality = useImageStore((state) => state.settings.imageQuality);
  const [isUploading, setIsUploading] = useState(false);

  const handleFiles = useCallback(
    async (incomingFiles: File[]) => {
      const availableSlots = MAX_FILE_COUNT - currentImages.length;
      if (availableSlots <= 0) {
        toast.error(`Maksimal ${MAX_FILE_COUNT} file per dokumen.`);
        return;
      }

      const seen = new Set(currentImages.map((image) => `${image.name}-${image.sizeKB}`));
      const validFiles: File[] = [];
      const errors: string[] = [];

      incomingFiles.forEach((file) => {
        const validationError = validateFile(file);
        if (validationError) {
          errors.push(`${file.name}: ${validationError}`);
          return;
        }

        const fingerprint = `${file.name}-${Math.round(file.size / 1024)}`;
        if (seen.has(fingerprint)) return;
        seen.add(fingerprint);
        validFiles.push(file);
      });

      if (errors.length > 0) toast.error(errors[0]);
      if (validFiles.length === 0) return;

      setIsUploading(true);
      const filesToAdd = validFiles.slice(0, availableSlots);
      const ids = await addImages(filesToAdd);

      await Promise.all(
        ids.map(async (id, index) => {
          const file = filesToAdd[index];
          try {
            if (isPdfFile(file)) {
              const document = await PDFDocument.load(await file.arrayBuffer());
              updateImage(id, {
                pageCount: document.getPageCount(),
                isCompressing: false,
              });
              return;
            }

            const dimensions = await getImageDimensions(file);
            const compressedFile = await compressImage(file, imageQuality);
            updateImage(id, {
              ...dimensions,
              compressedFile,
              sizeKB: Math.round(compressedFile.size / 1024),
              isCompressing: false,
            });
          } catch (error) {
            removeImage(id);
            toast.error(error instanceof Error ? error.message : `Ada masalah saat memproses ${file.name}.`);
          }
        }),
      );

      setIsUploading(false);
      toast.success(`${filesToAdd.length} file siap dibuat jadi PDF.`);
    },
    [addImages, currentImages, imageQuality, removeImage, updateImage],
  );

  return { handleFiles, isUploading };
}
