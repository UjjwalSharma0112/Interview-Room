"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Check,
  Plus,
  Volume2,
  VolumeX,
  Upload,
  FileText,
  X,
  Loader2,
} from "lucide-react";
import type { SessionConfig, Difficulty } from "@/lib/types";

// Helper to dynamically load PDF.js from CDN
const loadPdfJS = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Browser environment required."));
      return;
    }
    if ((window as any).pdfjsLib) {
      resolve((window as any).pdfjsLib);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js";
    script.onload = () => {
      (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js";
      resolve((window as any).pdfjsLib);
    };
    script.onerror = () => reject(new Error("Failed to load PDF parser helper."));
    document.head.appendChild(script);
  });
};

// Helper to dynamically load Mammoth.js from CDN
const loadMammoth = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Browser environment required."));
      return;
    }
    if ((window as any).mammoth) {
      resolve((window as any).mammoth);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js";
    script.onload = () => resolve((window as any).mammoth);
    script.onerror = () => reject(new Error("Failed to load DOCX parser helper."));
    document.head.appendChild(script);
  });
};

const extractTextFromPdf = async (arrayBuffer: ArrayBuffer): Promise<string> => {
  const pdfjsLib = await loadPdfJS();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(" ");
    fullText += pageText + "\n";
  }
  return fullText;
};

const extractTextFromDocx = async (arrayBuffer: ArrayBuffer): Promise<string> => {
  const mammoth = await loadMammoth();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
};

const parseFile = async (file: File): Promise<string> => {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "txt") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = () => reject(new Error("Failed to read text file."));
      reader.readAsText(file);
    });
  } else if (extension === "pdf") {
    const arrayBuffer = await file.arrayBuffer();
    return await extractTextFromPdf(arrayBuffer);
  } else if (extension === "docx") {
    const arrayBuffer = await file.arrayBuffer();
    return await extractTextFromDocx(arrayBuffer);
  } else {
    throw new Error("Unsupported file format. Please upload PDF, DOCX, or TXT.");
  }
};

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

const PRESET_TOPICS = [
  "Frontend development with React",
  "Backend development with Node.js",
  "Full-Stack development",
  "System Design",
  "Data Structures & Algorithms",
  "Product Management",
];

interface SetupPanelProps {
  onStart: (config: SessionConfig) => void;
  isTtsEnabled: boolean;
  onToggleTts: (enabled: boolean) => void;
}

export default function SetupPanel({
  onStart,
  isTtsEnabled,
  onToggleTts,
}: SetupPanelProps) {
  const [selectedPreset, setSelectedPreset] = useState(PRESET_TOPICS[1]);
  const [customTopic, setCustomTopic] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [context, setContext] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const [fileName, setFileName] = useState("");
  const [isDragActive, setIsDragActive] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const isCustom = selectedPreset === "custom";
  const activeTopic = isCustom ? customTopic : selectedPreset;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setErrorMsg("");
    setIsExtracting(true);
    try {
      const text = await parseFile(file);
      if (!text || text.trim().length === 0) {
        throw new Error("Could not extract any readable text from this file.");
      }
      setContext(text);
      setFileName(file.name);
      
      // Auto-add prompt to additional context if not already present
      setAdditionalContext((prev) => {
        const trimmed = prev.trim();
        const promptText = "Ask questions based on my resume";
        if (trimmed.includes(promptText)) return prev;
        if (!trimmed) return promptText;
        if (trimmed.endsWith(".") || trimmed.endsWith("!")) {
          return `${trimmed} ${promptText}`;
        }
        return `${trimmed}. ${promptText}`;
      });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to parse file.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleRemoveFile = () => {
    setContext("");
    setFileName("");
    setErrorMsg("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-xl"
    >
      <header className="mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
          Setup Interview
        </p>
        <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-fg">
          Ready to begin?
        </h1>
        <p className="mt-3 text-muted">
          Pick a focus area or define your own surgery. The interviewer adapts
          to your choice.
        </p>
      </header>

      <div className="space-y-10">
        {/* Topic Selection (Custom Dropdown) */}
        <section className="space-y-4">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
            Interview Topic
          </label>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className={`flex w-full items-center justify-between rounded-card border px-4 py-3.5 text-left transition-all ${
                isOpen
                  ? "border-accent ring-1 ring-accent/20 bg-surface/80"
                  : "border-line bg-surface/40 hover:border-fg/30"
              }`}
            >
              <span
                className={`text-sm ${isCustom && !customTopic ? "text-faint" : "text-fg"}`}
              >
                {isCustom ? customTopic || "Custom topic..." : selectedPreset}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-faint transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 4, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute z-50 w-full overflow-hidden rounded-card border border-line bg-raised shadow-lift"
                >
                  <div className="max-h-64 overflow-y-auto py-1.5">
                    {PRESET_TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(topic);
                          setIsOpen(false);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-muted transition-colors hover:bg-accent-soft hover:text-accent"
                      >
                        {topic}
                        {selectedPreset === topic && (
                          <Check className="h-3.5 w-3.5" />
                        )}
                      </button>
                    ))}
                    <div className="my-1.5 h-px bg-line/60" />
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPreset("custom");
                        setIsOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-muted transition-colors hover:bg-accent-soft hover:text-accent"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Custom topic...
                      {isCustom && <Check className="ml-auto h-3.5 w-3.5" />}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {isCustom && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="pt-1"
            >
              <input
                autoFocus
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                className="w-full rounded-card border border-accent bg-surface/60 px-4 py-3.5 text-sm outline-none placeholder:text-faint"
                placeholder="e.g. Distributed Systems in Go..."
              />
            </motion.div>
          )}
        </section>

        {/* Difficulty Selection */}
        <fieldset className="space-y-4">
          <legend className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Difficulty
          </legend>
          <div className="flex gap-2">
            {DIFFICULTIES.map((d) => {
              const active = difficulty === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`rounded-pill border px-5 py-2 text-sm transition-all ${
                    active
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-line text-muted hover:border-fg hover:text-fg"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Voice Setting */}
        <section className="space-y-4">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
            Interviewer Voice
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onToggleTts(true)}
              className={`flex items-center gap-1.5 rounded-pill border px-5 py-2 text-sm transition-all ${
                isTtsEnabled
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line text-muted hover:border-fg hover:text-fg"
              }`}
            >
              <Volume2 className="h-4 w-4" />
              Voice Enabled
            </button>
            <button
              type="button"
              onClick={() => onToggleTts(false)}
              className={`flex items-center gap-1.5 rounded-pill border px-5 py-2 text-sm transition-all ${
                !isTtsEnabled
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line text-muted hover:border-fg hover:text-fg"
              }`}
            >
              <VolumeX className="h-4 w-4" />
              Voice Disabled
            </button>
          </div>
        </section>

        {/* Resume Upload (Replaces Context Input) */}
        <div className="space-y-4">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
            Upload Resume{" "}
            <span className="text-faint">· optional</span>
          </label>
          
          {isExtracting ? (
            <div className="flex flex-col items-center justify-center rounded-card border border-line bg-surface/40 px-6 py-8 text-center">
              <Loader2 className="h-8 w-8 text-accent animate-spin" />
              <p className="mt-3 text-sm font-medium text-fg">Extracting text from resume...</p>
              <p className="text-xs text-faint">This will only take a moment</p>
            </div>
          ) : fileName ? (
            <div className="flex items-center justify-between rounded-card border border-accent bg-accent-soft/10 px-4 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg truncate">
                    {fileName}
                  </p>
                  <p className="text-xs text-muted">
                    {(context.length / 1024).toFixed(1)} KB extracted
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="rounded-full p-1.5 text-faint hover:bg-surface hover:text-warn transition-all cursor-pointer"
                aria-label="Remove resume"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative flex flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-8 text-center transition-all ${
                isDragActive
                  ? "border-accent bg-accent-soft/30"
                  : "border-line bg-surface/40 hover:border-fg/30"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.docx,.txt"
                className="hidden"
                id="resume-upload-input"
              />
              <label
                htmlFor="resume-upload-input"
                className="flex cursor-pointer flex-col items-center gap-3 text-muted hover:text-fg transition-colors w-full"
              >
                <Upload className="h-8 w-8 text-faint" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    <span className="text-accent hover:underline">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-faint">
                    PDF, DOCX, or TXT (up to 10MB)
                  </p>
                </div>
              </label>
            </div>
          )}

          {errorMsg && (
            <p className="mt-2 text-xs text-warn flex items-center gap-1.5" role="alert">
              <span className="h-1.5 w-1.5 rounded-full bg-warn" />
              <span>{errorMsg}</span>
            </p>
          )}
        </div>

        {/* Additional Context & Prompt Suggestions */}
        <div className="space-y-4">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
            Additional Context / Prompt{" "}
            <span className="text-faint">· optional</span>
          </label>
          <textarea
            value={additionalContext}
            onChange={(e) => setAdditionalContext(e.target.value)}
            rows={3}
            className="w-full resize-none rounded-card border border-line bg-surface/60 px-4 py-3.5 text-sm outline-none focus:border-accent placeholder:text-faint transition-all"
            placeholder="Tell us about the role, or specify instructions (e.g. Ask questions based on my resume)..."
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="text-xs text-faint self-center mr-1">Suggestions:</span>
            {[
              "Ask questions based on my resume",
              "Focus on my projects and experience",
              "Deep-dive into technical trade-offs",
            ].map((promptText) => (
              <button
                key={promptText}
                type="button"
                onClick={() => {
                  setAdditionalContext((prev) => {
                    const trimmed = prev.trim();
                    if (!trimmed) return promptText;
                    if (trimmed.endsWith(".") || trimmed.endsWith("!")) {
                      return `${trimmed} ${promptText}`;
                    }
                    return `${trimmed}. ${promptText}`;
                  });
                }}
                className="rounded-pill border border-line bg-surface/40 px-3 py-1 text-xs text-muted hover:border-accent hover:text-accent hover:bg-accent-soft/20 transition-all cursor-pointer"
              >
                {promptText}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={isCustom && !customTopic.trim()}
        onClick={() => {
          const parts = [];
          if (context.trim()) {
            parts.push(`[Candidate's Resume Text]:\n${context.trim()}`);
          }
          if (additionalContext.trim()) {
            parts.push(`[Candidate's Additional Context/Instructions]:\n${additionalContext.trim()}`);
          }
          const combinedContext = parts.join("\n\n");

          onStart({
            topic: activeTopic,
            difficulty,
            interviewContext: combinedContext || "Standard interview",
          });
        }}
        className="mt-12 flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 font-medium text-accent-contrast transition-all hover:-translate-y-0.5 hover:opacity-95 disabled:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Begin Interview
        <ArrowRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
