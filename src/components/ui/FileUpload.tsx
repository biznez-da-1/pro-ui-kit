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

type UploadState = {
  files: File[];
  dragging: boolean;
  rejectedTypes: string[];
  rejectedSizes: string[];
};

type UploadAction =
  | { type: "drag"; value: boolean }
  | { type: "reject"; types: string[]; sizes: string[] }
  | { type: "select"; files: File[] }
  | { type: "remove"; index: number };

const initialState: UploadState = {
  files: [],
  dragging: false,
  rejectedTypes: [],
  rejectedSizes: [],
};

function uploadReducer(state: UploadState, action: UploadAction): UploadState {
  switch (action.type) {
    case "drag":
      return { ...state, dragging: action.value };
    case "reject":
      return { ...state, rejectedTypes: action.types, rejectedSizes: action.sizes };
    case "select":
      return { ...state, files: action.files, dragging: false };
    case "remove":
      return { ...state, files: state.files.filter((_, index) => index !== action.index) };
  }
}

function acceptedByRule(file: File, rule: string): boolean {
  if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
  if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
  return file.type.toLowerCase() === rule;
}

function isAccepted(file: File, accept?: string): boolean {
  const rules = accept?.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean) ?? [];
  return rules.length === 0 || rules.some((rule) => acceptedByRule(file, rule));
}

function identity(file: File): string {
  return [file.name, file.size, file.lastModified, file.type].join("\u0000");
}

function displaySize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function hasSizeLimit(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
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
  const [state, dispatch] = React.useReducer(uploadReducer, initialState);
  const currentFiles = React.useRef<File[]>([]);

  const commitFiles = (next: File[]) => {
    currentFiles.current = next;
    dispatch({ type: "select", files: next });
    onFilesChange?.(next);
  };

  const ingest = (candidates: File[]) => {
    if (disabled) return;

    const rejectedTypes = candidates.filter((file) => !isAccepted(file, accept));
    const typeMatches = candidates.filter((file) => isAccepted(file, accept));
    const rejectedSizes = hasSizeLimit(maxSize)
      ? typeMatches.filter((file) => file.size > maxSize)
      : [];
    const usable = hasSizeLimit(maxSize)
      ? typeMatches.filter((file) => file.size <= maxSize)
      : typeMatches;

    dispatch({
      type: "reject",
      types: rejectedTypes.map((file) => file.name),
      sizes: rejectedSizes.map((file) => file.name),
    });

    if (usable.length === 0) return;

    let next: File[];
    if (!multiple) {
      next = [usable[0]];
    } else {
      const known = new Set(currentFiles.current.map(identity));
      const additions = usable.filter((file) => {
        const key = identity(file);
        if (known.has(key)) return false;
        known.add(key);
        return true;
      });
      next = [...currentFiles.current, ...additions];
    }
    commitFiles(next);
  };

  const remove = (index: number) => {
    if (disabled) return;
    commitFiles(currentFiles.current.filter((_, currentIndex) => currentIndex !== index));
  };

  const openFilePicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    dispatch({ type: "drag", value: false });
    if (!disabled) ingest(Array.from(event.dataTransfer.files));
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
          const selected = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
          ingest(selected);
        }}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={openFilePicker}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) dispatch({ type: "drag", value: true });
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            dispatch({ type: "drag", value: false });
          }
        }}
        onDrop={handleDrop}
        className={cn(
          "flex min-h-44 w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-5 py-8 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500",
          state.dragging
            ? "border-indigo-400 bg-indigo-500/10"
            : "border-neutral-700 bg-neutral-950 hover:border-neutral-500",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-900 text-neutral-300">
          <FileUp className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-neutral-100">
          {state.dragging ? "Drop files to add" : "Choose files or drag them here"}
        </span>
        <span className="text-xs text-neutral-400">
          {multiple ? "You can select multiple files" : "Select one file"}
        </span>
        {accept && <span className="text-xs text-neutral-400">Accepted formats: {accept}</span>}
        {hasSizeLimit(maxSize) && (
          <span className="text-xs text-neutral-400">Maximum size per file: {displaySize(maxSize)}</span>
        )}
      </button>

      {state.rejectedTypes.length > 0 && (
        <div role="status" aria-live="polite" className="rounded-lg border border-amber-900/50 bg-amber-950/30 p-3 text-sm text-amber-300">
          <p>These files were not added because their type is not accepted:</p>
          <ul className="mt-1 list-disc pl-5">
            {state.rejectedTypes.map((name, index) => <li key={name + index}>{name}</li>)}
          </ul>
        </div>
      )}

      {state.rejectedSizes.length > 0 && hasSizeLimit(maxSize) && (
        <div role="status" aria-live="polite" className="rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-300">
          <p>These files exceed the size limit and were not added:</p>
          <ul className="mt-1 list-disc pl-5">
            {state.rejectedSizes.map((name, index) => <li key={name + index}>{name}</li>)}
          </ul>
          <p className="mt-1">Maximum size: {displaySize(maxSize)}.</p>
        </div>
      )}

      {state.files.length > 0 && (
        <ul className="space-y-2" aria-label="Selected files">
          {state.files.map((file, index) => (
            <li key={identity(file) + "-" + index} className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-200">{file.name}</p>
                <p className="text-xs text-neutral-500">{displaySize(file.size)}</p>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => remove(index)}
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
