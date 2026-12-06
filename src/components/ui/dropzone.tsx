"use client";

import * as React from "react";
import { CircleAlert, FileCheck2, FileUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

export type DropzoneState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string; /** 0–100 */ progress: number }
  | { status: "error"; message: string }
  | { status: "done"; fileName: string; detail?: string };

export interface DropzoneProps {
  state: DropzoneState;
  onFile: (file: File) => void;
  /** e.g. ".csv,.xlsx" */
  accept: string;
  /** Shown to the user, e.g. "CSV or XLSX". */
  acceptLabel: string;
  maxBytes?: number;
  /** What to do about an oversize file; defaults to advice for spreadsheets. */
  tooLargeHint?: string;
  disabled?: boolean;
  className?: string;
}

const MB = 1024 * 1024;

/**
 * File drop target with idle, drag-over, uploading (progress), error and done states.
 * It is a real button (Enter/Space open the file picker); oversize files are rejected
 * here before onFile is called.
 */
export function Dropzone({
  state,
  onFile,
  accept,
  acceptLabel,
  maxBytes = 5 * MB,
  tooLargeHint = "Split the sheet or remove unused columns.",
  disabled,
  className,
}: DropzoneProps) {
  const input = React.useRef<HTMLInputElement>(null);
  const statusId = React.useId();
  const [over, setOver] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);
  const busy = state.status === "uploading";
  const limit = maxBytes >= MB ? `${Math.round(maxBytes / MB)} MB` : `${Math.round(maxBytes / 1024)} KB`;

  function take(file: File | undefined) {
    if (!file) return;
    if (file.size > maxBytes) {
      setLocalError(`${file.name} is larger than ${limit}. ${tooLargeHint}`);
      return;
    }
    setLocalError(null);
    onFile(file);
  }

  const error = localError ?? (state.status === "error" ? state.message : null);
  const view = error ? "error" : state.status;

  return (
    <div className={className}>
      <button
        type="button"
        disabled={disabled || busy}
        aria-describedby={statusId}
        data-drag={over ? "over" : undefined}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !busy) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!disabled && !busy) take(e.dataTransfer.files[0]);
        }}
        className={cn(
          "focus-ring flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border-strong bg-surface-1 px-6 py-10 text-center transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-surface-1",
          "drag-over:border-solid drag-over:border-accent-text drag-over:bg-accent-subtle",
          view === "error" && "border-danger",
          view === "done" && "border-solid border-border",
        )}
      >
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-md bg-surface-2 text-muted",
            view === "error" && "text-danger",
            view === "done" && "text-success",
          )}
        >
          {view === "uploading" ? (
            <Loader2 {...ICON} className="animate-spin" />
          ) : view === "error" ? (
            <CircleAlert {...ICON} />
          ) : view === "done" ? (
            <FileCheck2 {...ICON} />
          ) : (
            <FileUp {...ICON} />
          )}
        </span>
        <span className="flex flex-col gap-1">
          <span className="text-sm font-medium text-text">
            {view === "uploading" && state.status === "uploading"
              ? `Uploading ${state.fileName}`
              : view === "done" && state.status === "done"
                ? state.fileName
                : over
                  ? "Drop to upload"
                  : "Drop a file here or browse"}
          </span>
          <span id={statusId} className={cn("text-sm", view === "error" ? "text-danger" : "text-muted")}>
            {error ??
              (state.status === "done"
                ? (state.detail ?? "Uploaded. Choose another file to replace it.")
                : `${acceptLabel}, up to ${limit}`)}
          </span>
        </span>
        {state.status === "uploading" && (
          <span
            role="progressbar"
            aria-label="Upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={state.progress}
            className="h-1 w-48 overflow-hidden rounded-sm bg-surface-3"
          >
            <span className="block h-full bg-accent transition-all duration-base" style={{ width: `${state.progress}%` }} />
          </span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
