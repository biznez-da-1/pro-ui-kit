"use client";

import * as React from "react";
import { FileUp, X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  onFilesChange?: (files: File[]) => void;
  className?: string;
  disabled?: boolean;
}

function fileMatchesAccept(file: File, accept?: string): boolean {
  if (!accept?.trim()) return true;

  return accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
      if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
      return file.type.toLowerCase() === rule;
    });
}

function fileKey(file: File): string {
  return [file.name, file.size, file.lastModified, file.type].join(":");
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileUpload({
  accept,
  multiple = false,
  maxSize,
  onFilesChange,
  className,
  disabled = false,
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const filesRef = React.useRef<File[]>([]);
  const [files, setFiles] = React.useState<File[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const [typeRejected, setTypeRejected] = React.useState<string[]>([]);
  const [sizeRejected, setSizeRejected] = React.useState<string[]>([]);

  const publishFiles = (next: File[]) => {
    filesRef.current = next;
    setFiles(next);
    onFilesChange?.(next);
  };

  const processFiles = (incoming: File[]) => {
    const invalidType = accept ? incoming.filter((file) => !fileMatchesAccept(file, accept)) : [];
    const typeValid = accept ? incoming.filter((file) => fileMatchesAccept(file, accept)) : incoming;
    const invalidSize = typeof maxSize === "number" && maxSize > 0
      ? typeValid.filter((file) => file.size > maxSize)
      : [];
    const sizeValid = typeof maxSize === "number" && maxSize > 0
      ? typeValid.filter((file) => file.size <= maxSize)
      : typeValid;

    setTypeRejected(invalidType.map((file) => file.name));
    setSizeRejected(invalidSize.map((file) => file.name));

    if (multiple) {
      const seen = new Set(filesRef.current.map(fileKey));
      const unique = sizeValid.filter((file) => {
        const key = fileKey(file);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      publishFiles([...filesRef.current, ...unique]);
    } else {
      publishFiles(sizeValid.slice(0, 1));
    }
  };

  const removeFile = (index: number) => {
    if (disabled) return;
    publishFiles(filesRef.current.filter((_, currentIndex) => currentIndex !== index));
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  };

  return (
    <section className={cn("w-full space-y-3", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        aria-label="Choose files"
        onChange={(event) => {
          processFiles(Array.from(event.currentTarget.files ?? []));
          event.currentTarget.value = "";
        }}
      />

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label="Choose files to upload"
        onClick={openPicker}
        onKeyDown={handleKeyDown}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) processFiles(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-5 py-8 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500",
          dragging ? "border-indigo-400 bg-indigo-500/10" : "border-neutral-700 bg-neutral-950 hover:border-neutral-500",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-900 text-neutral-300">
          <FileUp className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-neutral-100">
          {dragging ? "Drop files to add" : "Choose files or drag them here"}
        </span>
        <span className="text-xs text-neutral-400">
          {multiple ? "You can select multiple files" : "Select one file"}
        </span>
        {accept && <span className="text-xs text-neutral-500">Accepted formats: {accept}</span>}
        {typeof maxSize === "number" && maxSize > 0 && (
          <span className="text-xs text-neutral-500">Maximum size per file: {formatBytes(maxSize)}</span>
        )}
      </div>

      {typeRejected.length > 0 && (
        <div role="status" aria-live="polite" className="rounded-lg border border-amber-900/50 bg-amber-950/30 p-3 text-sm text-amber-300">
          <p>These files were not added because their type is not accepted:</p>
          <ul className="mt-1 list-disc pl-5">{typeRejected.map((name, index) => <li key={name + index}>{name}</li>)}</ul>
        </div>
      )}

      {sizeRejected.length > 0 && typeof maxSize === "number" && (
        <div role="status" aria-live="polite" className="rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-300">
          <p>These files exceed the size limit and were not added:</p>
          <ul className="mt-1 list-disc pl-5">{sizeRejected.map((name, index) => <li key={name + index}>{name}</li>)}</ul>
          <p className="mt-1">Maximum size: {formatBytes(maxSize)}.</p>
        </div>
      )}

      {files.length > 0 && (
        <ul className="space-y-2" aria-label="Selected files">
          {files.map((file, index) => (
            <li key={fileKey(file) + "-" + index} className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-200">{file.name}</p>
                <p className="text-xs text-neutral-500">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeFile(index)}
                aria-label={`Remove ${file.name}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
