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
} from "lucide-react";
import type { SessionConfig, Difficulty } from "@/lib/types";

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
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const isCustom = selectedPreset === "custom";
  const activeTopic = isCustom ? customTopic : selectedPreset;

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

        {/* Context */}
        <div className="space-y-4">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
            Additional Information{" "}
            <span className="text-faint">· optional</span>
          </label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={3}
            className="w-full resize-none rounded-card border border-line bg-surface/60 px-4 py-3.5 text-sm outline-none focus:border-accent"
            placeholder="Tell us about the role or specific areas to focus on..."
          />
        </div>
      </div>

      <button
        type="button"
        disabled={isCustom && !customTopic.trim()}
        onClick={() =>
          onStart({
            topic: activeTopic,
            difficulty,
            interviewContext: context || "Standard interview",
          })
        }
        className="mt-12 flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 font-medium text-accent-contrast transition-all hover:-translate-y-0.5 hover:opacity-95 disabled:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Begin Interview
        <ArrowRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
