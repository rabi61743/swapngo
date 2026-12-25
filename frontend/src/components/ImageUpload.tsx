"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";

interface ImageUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
}

export default function ImageUpload({ files, onChange, max = 5 }: ImageUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const accepted = Array.from(newFiles).filter((f) => {
        const ext = f.name.toLowerCase();
        return (
          (ext.endsWith(".jpg") || ext.endsWith(".jpeg") || ext.endsWith(".png") || ext.endsWith(".webp")) &&
          f.size <= 5 * 1024 * 1024
        );
      });
      const combined = [...files, ...accepted].slice(0, max);
      onChange(combined);
    },
    [files, max, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const removeFile = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors
          ${dragOver ? "border-[#e85d04] bg-orange-50" : "border-stone-200 hover:border-stone-300 bg-white"}
          ${files.length >= max ? "opacity-50 pointer-events-none" : ""}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }}
        />
        <svg className="mx-auto mb-2 text-stone-300" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 16V8m0 0l-3 3m3-3l3 3" />
          <path d="M3 16v2a2 2 0 002 2h14a2 2 0 002-2v-2" />
        </svg>
        <p className="text-sm text-stone-500">
          {files.length >= max ? `${max} images max` : "Drop photos here or click to browse"}
        </p>
        <p className="text-xs text-stone-300 mt-1">JPG, PNG, WebP &middot; max 5MB each</p>
      </div>

      {files.length > 0 && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {files.map((file, i) => (
            <div key={i} className="relative group w-20 h-20 rounded-lg overflow-hidden bg-stone-100 shrink-0">
              <Image
                src={URL.createObjectURL(file)}
                alt={`Upload ${i + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2">
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
