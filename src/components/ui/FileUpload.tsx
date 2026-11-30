"use client";

import * as React from "react";
import { FileUp, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  onFilesChange?: (files: File[]) => void;
  className?: string;
  disabled?: boolean;
}

function matchesAcceptedType(file: File, accept?: string): boolean {
  if (!accept) return true;
  const rules = accept.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return mime.startsWith(rule.slice(0, -1));
    return mime === rule;
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export function FileUpload({
  accept,
  multiple = false,
  maxSize,
  onFilesChange,
  className,
  disabled = false,
}: FileUploadProps) {
  const picker = React.useRef<HTMLInputElement>(null);
  const selectionRef = React.useRef<File[]>([]);
  const [selection, setSelection] = React.useState<File[]>([]);
  const [hovering, setHovering] = React.useState(false);
  const [oversize, setOversize] = React.useState<string[]>([]);
  const [wrongType, setWrongType] = React.useState<string[]>([]);

  const chooseFiles = (source: FileList | File[]) => {
    const incoming = Array.from(source);
    const rejectedType = accept
      ? incoming.filter((file) => !matchesAcceptedType(file, accept))
      : [];
    const accepted = accept
      ? incoming.filter((file) => matchesAcceptedType(file, accept))
      : incoming;
    const rejected = maxSize
      ? accepted.filter((file) => file.size > maxSize)
      : [];
    const valid = maxSize
      ? accepted.filter((file) => file.size <= maxSize)
      : accepted;

    setWrongType(rejectedType.map((file) => file.name));
    setOversize(rejected.map((file) => file.name));
    const next = multiple ? selectionRef.current.concat(valid) : valid.slice(0, 1);
    selectionRef.current = next;
    setSelection(next);
    onFilesChange?.(next);
  };

  const removeSelected = (fileToRemove: File) => {
    const next = selectionRef.current.filter((file) => file !== fileToRemove);
    selectionRef.current = next;
    setSelection(next);
    onFilesChange?.(next);
  };

  const openPicker = () => {
    if (!disabled) picker.current?.click();
  };

  return (
    <section className={cn("w-full space-y-3", className)}>
      <input
        ref={picker}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          chooseFiles(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
        }}
      />

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label="Choose files to upload"
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openPicker();
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setHovering(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setHovering(false);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          setHovering(false);
          if (!disabled) chooseFiles(event.dataTransfer.files);
        }}
        className={cn(
          "flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-5 py-8 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500",
          hovering
            ? "border-indigo-400 bg-indigo-500/10"
            : "border-neutral-700 bg-neutral-950 hover:border-neutral-500",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-900 text-neutral-300">
          <FileUp className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-neutral-100">
          {hovering ? "Release to add files" : "Add files"}
        </span>
        <span className="text-xs text-neutral-400">
          Drag items into this area, or press to browse
        </span>
        {accept && <span className="text-xs text-neutral-500">File types: {accept}</span>}
        {maxSize && <span className="text-xs text-neutral-500">Limit per file: {formatFileSize(maxSize)}</span>}
      </div>

      {wrongType.length > 0 && accept && (
        <div className="rounded-lg border border-amber-900/50 bg-amber-950/30 p-3 text-sm text-amber-300" role="status" aria-live="polite">
          <p>Some files didn't match the accepted file types and weren't added:</p>
          <ul className="mt-1 list-disc pl-5">
            {wrongType.map((name, index) => <li key={name + "-" + index}>{name}</li>)}
          </ul>
          <p className="mt-1">Accepted types: {accept}.</p>
        </div>
      )}

      {oversize.length > 0 && maxSize && (
        <div className="rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-300" role="status" aria-live="polite">
          <p>Some files were too large and weren't added:</p>
          <ul className="mt-1 list-disc pl-5">
            {oversize.map((name, index) => <li key={name + "-" + index}>{name}</li>)}
          </ul>
          <p className="mt-1">Maximum file size: {formatFileSize(maxSize)}.</p>
        </div>
      )}

      {selection.length > 0 && (
        <ul className="space-y-2" aria-label="Selected files">
          {selection.map((file, index) => (
            <li
              key={file.name + "-" + file.lastModified + "-" + index}
              className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-200">{file.name}</p>
                <p className="text-xs text-neutral-500">{formatFileSize(file.size)}</p>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeSelected(file)}
                aria-label={"Remove " + file.name}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
