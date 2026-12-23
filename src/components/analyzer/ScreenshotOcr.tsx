"use client";

import { useEffect, useRef, useState } from "react";
import { FileImage, ImageUp, Loader2, RotateCcw, ShieldCheck } from "lucide-react";

type OcrStage = "idle" | "reading" | "done" | "error";

interface ScreenshotOcrProps {
  onExtracted: (text: string) => void;
  disabled?: boolean;
}

const MAX_BYTES = 8 * 1024 * 1024;

export function ScreenshotOcr({ onExtracted, disabled = false }: ScreenshotOcrProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const runIdRef = useRef(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [stage, setStage] = useState<OcrStage>("idle");
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const reset = () => {
    runIdRef.current += 1;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreviewUrl(null);
    setFileName("");
    setStage("idle");
    setProgress(0);
    setStatusText("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (PNG, JPG, or WebP).");
      setStage("error");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("That image is larger than 8 MB. Please upload a smaller screenshot.");
      setStage("error");
      return;
    }

    runIdRef.current += 1;
    const runId = runIdRef.current;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(file);
    previewRef.current = url;

    setPreviewUrl(url);
    setFileName(file.name || "screenshot");
    setStage("reading");
    setProgress(0);
    setError(null);
    setStatusText("Preparing OCR engine…");

    try {
      const tesseract = await import("tesseract.js");
      const worker = await tesseract.createWorker("eng", 1, {
        logger: (message: { status?: string; progress?: number }) => {
          if (runId !== runIdRef.current) return;
          const status = message.status ?? "";
          if (status === "recognizing text") {
            setStatusText("Reading the screenshot…");
            setProgress(Math.round(Math.max(0, Math.min(1, message.progress ?? 0)) * 100));
          } else if (status.includes("language") || status.includes("traineddata")) {
            setStatusText("Loading the English text model…");
          } else if (status.includes("core")) {
            setStatusText("Loading the OCR engine…");
          } else if (status.includes("initializing")) {
            setStatusText("Starting text recognition…");
          }
        },
      });

      try {
        const result = await worker.recognize(file);
        const rawText = result.data.text ?? "";
        const text = rawText
          // Rejoin URLs that the OCR engine broke across lines (with or without a hyphen).
          .replace(/(https?:\/\/[^\s]*?)-\s*\n\s*/gi, "$1-")
          .replace(/(https?:\/\/[^\s]+)\s*\n\s*(?=[a-z0-9-]+\.[a-z]{2,})/gi, "$1")
          .replace(/[ \t]+\n/g, "\n")
          .replace(/\n{3,}/g, "\n\n")
          .trim();
        if (runId !== runIdRef.current) return;
        await worker.terminate();

        if (text.length < 4) {
          setStage("error");
          setError("We couldn't read enough text from that image. Try a clearer crop, or paste the message instead.");
          return;
        }

        setStage("done");
        setProgress(100);
        setStatusText("Text extracted");
        onExtracted(text);
      } catch {
        await worker.terminate().catch(() => undefined);
        throw new Error("ocr-failed");
      }
    } catch {
      if (runId !== runIdRef.current) return;
      setStage("error");
      setError("Screenshot reading failed. You can paste the message text manually instead.");
    }
  };

  const loadSampleScreenshot = async () => {
    if (disabled || stage === "reading") return;
    try {
      setError(null);
      const response = await fetch("/samples/kyc-screenshot.png", { cache: "force-cache" });
      if (!response.ok) throw new Error("sample-fetch-failed");
      const blob = await response.blob();
      const file = new File([blob], "kyc-screenshot.png", { type: blob.type || "image/png" });
      await handleFile(file);
    } catch {
      setStage("error");
      setError("Could not load the sample screenshot. You can paste the message text instead.");
    }
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />

      {!previewUrl ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload a screenshot to read its text"
          onClick={openPicker}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            const file = event.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition-colors ${
            dragOver ? "border-signal bg-signal-soft/50" : "border-ink/20 bg-paper/55 hover:border-signal/60 hover:bg-paper"
          } ${disabled ? "pointer-events-none opacity-60" : ""}`}
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-paper-light text-signal shadow-sm">
            <ImageUp className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <p className="mt-4 text-[14.5px] font-bold text-ink">Drop a screenshot here, or click to upload</p>
          <p className="mt-1.5 text-[12.5px] text-muted">PNG, JPG or WebP · up to 8 MB</p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-paper-light px-3 py-1 text-[11px] font-semibold text-ink-soft/75">
            <ShieldCheck className="h-3.5 w-3.5 text-teal" />
            OCR runs in your browser
          </span>
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-paper/55 p-3">
          <div className="relative overflow-hidden rounded-xl border border-line bg-ink/[0.04]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Screenshot preview" className="max-h-[230px] w-full object-contain" />
            {stage === "reading" ? (
              <div className="absolute inset-0 overflow-hidden bg-ink/10">
                <div className="scan-line absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-signal/45 to-transparent" />
              </div>
            ) : null}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="flex min-w-0 items-center gap-1.5 truncate text-[12px] font-semibold text-ink-soft">
              <FileImage className="h-3.5 w-3.5 shrink-0 text-muted" />
              <span className="truncate">{fileName}</span>
            </p>
            <button
              type="button"
              onClick={reset}
              disabled={stage === "reading" || disabled}
              className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-ink underline decoration-ink/25 underline-offset-4 hover:text-signal disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" />
              Choose another
            </button>
          </div>

          {stage === "reading" ? (
            <div className="mt-3" aria-live="polite">
              <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-signal" />
                  {statusText || "Reading the screenshot…"}
                </span>
                <span className="font-mono text-[11px] text-muted">{progress}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-signal transition-[width] duration-300" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                The first run downloads a small OCR model. The image stays in your browser and is never uploaded.
              </p>
            </div>
          ) : null}
        </div>
      )}

      {!previewUrl ? (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-line/75 bg-paper/65 px-4 py-2.5">
          <p className="text-[12px] leading-snug text-ink-soft/70">No screenshot handy? Use our demo SMS.</p>
          <button
            type="button"
            onClick={() => void loadSampleScreenshot()}
            disabled={disabled}
            className="shrink-0 rounded-full border border-ink/15 bg-paper-light px-3 py-1.5 text-[11.5px] font-bold text-ink transition-colors hover:border-signal/40 hover:text-signal disabled:opacity-50"
          >
            Try sample screenshot
          </button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[12.5px] leading-relaxed text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-3 rounded-2xl border border-line/75 bg-paper/65 px-4 py-3 text-[12px] leading-[1.65] text-ink-soft/70">
        After reading, the extracted text opens in the <strong className="font-bold text-ink">Paste message</strong> tab
        so you can fix any OCR mistakes before decoding.
      </div>
    </div>
  );
}
