"use client";

// SetupPanel — the calm pre-interview step. Pick a role, optionally paste a job
// description, optionally attach a resume (UI only for now). Deliberately spare
// so it feels like settling into a chair, not filling out a form.
import { useState } from "react";
import { motion } from "framer-motion";
import { Paperclip, ArrowRight } from "lucide-react";
import type { SessionConfig } from "@/lib/types";

const ROLES = [
  "Frontend Engineer",
  "Backend Engineer",
  "Full-Stack Engineer",
  "Data Scientist",
  "Product Manager",
  "Engineering Manager",
];

interface SetupPanelProps {
  onStart: (config: SessionConfig) => void;
}

export default function SetupPanel({ onStart }: SetupPanelProps) {
  const [role, setRole] = useState(ROLES[1]);
  const [jobDescription, setJobDescription] = useState("");
  const [resumeName, setResumeName] = useState<string | null>(null);

  function start() {
    onStart({
      targetRole: role,
      jobDescription: jobDescription.trim() || undefined,
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }}
      className="mx-auto w-full max-w-xl"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
        Before we begin
      </p>
      <h1 className="mt-3 font-display text-3xl font-medium leading-tight text-fg sm:text-4xl">
        Take a seat. What are we interviewing for?
      </h1>
      <p className="mt-3 text-muted">
        One focused interviewer, adaptive questions, and an honest read at the
        end. Nothing leaves this room.
      </p>

      <div className="mt-8 space-y-6">
        <fieldset>
          <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            Target role
          </legend>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => {
              const active = r === role;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  aria-pressed={active}
                  className={`rounded-pill border px-3.5 py-1.5 text-sm transition-colors ${
                    active
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-faint text-muted hover:border-fg hover:text-fg"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="jd"
            className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-muted"
          >
            Job description <span className="text-faint">· optional</span>
          </label>
          <textarea
            id="jd"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={3}
            placeholder="Paste the posting to tailor the questions…"
            className="w-full resize-none rounded-card border border-line bg-surface/60 px-3.5 py-3 text-sm leading-relaxed text-fg placeholder:text-faint focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
            Resume <span className="text-faint">· optional</span>
          </span>
          <label
            htmlFor="resume"
            className="flex cursor-pointer items-center gap-2.5 rounded-card border border-dashed border-line px-3.5 py-3 text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg"
          >
            <Paperclip className="h-4 w-4" aria-hidden />
            {resumeName ?? "Attach a PDF or paste later"}
            <input
              id="resume"
              type="file"
              accept=".pdf,.doc,.docx"
              className="sr-only"
              onChange={(e) => setResumeName(e.target.files?.[0]?.name ?? null)}
            />
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={start}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-pill bg-accent px-5 py-3 font-medium text-accent-contrast transition-transform hover:-translate-y-0.5"
      >
        Begin interview
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </motion.div>
  );
}
