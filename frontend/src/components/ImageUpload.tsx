"use client";

import { useState, useCallback, useRef } from "react";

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
        return (ext.endsWith(".jpg") || ext.endsWith(".jpeg") || ext.endsWith(".png") || ext.endsWith(".webp")) && f.size <= 5 * 1024 * 1024;
      });
      onChange([...files, ...accepted].slice(0, max));
    },
    [files, max, onChange]
  );

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const removeFile = (i: number) => onChange(files.filter((_, idx) => idx !== i));

  if (files.length > 0) {
    return (
      <div>
        <div className="flex gap-2 flex-wrap">
          {files.map((file, i) => (
            <div key={i} className="relative group w-[72px] h-[72px] rounded-lg overflow-hidden bg-[#ebe6e0]">
              <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
              <button type="button" onClick={() => removeFile(i)}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2"><path d="M4 4l8 8M12 4l-8 8"/></svg>
              </button>
            </div>
          ))}
          {files.length < max && (
            <button type="button" onClick={() => inputRef.current?.click()}
              className="w-[72px] h-[72px] rounded-lg border-2 border-dashed border-[#e0dbd5] hover:border-[#c4b5a6] flex items-center justify-center transition-colors">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#c4b5a6" strokeWidth="1.5"><path d="M9 4v10M4 9h10"/></svg>
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
          onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
      </div>
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-xl py-8 text-center cursor-pointer transition-colors ${
        dragOver ? "border-[#d4552a] bg-[#d4552a]/[0.03]" : "border-[#e0dbd5] hover:border-[#c4b5a6]"
      }`}
    >
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
        onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
      <svg className="mx-auto mb-2 text-[#c4b5a6]" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 16V8m0 0l-3 3m3-3l3 3" /><path d="M3 16v2a2 2 0 002 2h14a2 2 0 002-2v-2" />
      </svg>
      <p className="text-[13px] text-[#8c8378]">Drop photos or click to browse</p>
      <p className="text-[11px] text-[#c4b5a6] mt-1">JPG, PNG, WebP &middot; up to 5</p>
    </div>
  );
}
