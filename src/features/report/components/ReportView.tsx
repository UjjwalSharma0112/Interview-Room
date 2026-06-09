"use client";

// ReportView — the post-interview report. Editorial and screenshot-worthy:
// a headline read, the held-up vs. cracked highlight, a competency radar, and
// the annotated transcript. Adapts to whichever theme it's placed in (the
// runner's dark surface or the recruiter's light surface).
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import type { Report } from "../types";
import CompetencyChart from "./CompetencyChart";
import AnnotatedTranscript from "./AnnotatedTranscript";

const stagger = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function ReportView({
  report,
  onRestart,
}: {
  report: Report;
  onRestart?: () => void;
}) {
  return (
    <article className="mx-auto w-full max-w-3xl space-y-12 py-8">
      {/* Headline read */}
      <motion.header
        custom={0}
        variants={stagger}
        initial="hidden"
        animate="show"
        className="space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            Interview report · {report.targetRole}
          </span>
          {onRestart && (
            <button
              type="button"
              onClick={onRestart}
              className="flex items-center gap-1.5 rounded-pill border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted hover:text-fg"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              New interview
            </button>
          )}
        </div>

        <div className="flex items-end gap-5">
          <span className="font-mono text-6xl font-semibold leading-none text-fg">
            {report.overall.toFixed(1)}
            <span className="text-2xl text-faint">/5</span>
          </span>
        </div>

        <p className="max-w-2xl font-display text-2xl font-medium leading-snug text-fg">
          {report.summary}
        </p>
      </motion.header>

      <div className="rule" />

      {/* Held up vs. cracked */}
      <motion.section
        custom={1}
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid gap-6 sm:grid-cols-2"
      >
        <HighlightColumn
          tone="positive"
          title="Where you held up"
          items={report.highlights.heldUp}
          empty="No exchanges cleared the bar this time."
        />
        <HighlightColumn
          tone="warn"
          title="Where you cracked under follow-ups"
          items={report.highlights.cracked}
          empty="You held your ground when answers were probed."
        />
      </motion.section>

      {/* Competencies */}
      <motion.section
        custom={2}
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid items-center gap-6 rounded-card border border-line bg-surface/40 p-6 sm:grid-cols-[1.1fr_1fr]"
      >
        <div className="space-y-3">
          <h3 className="font-display text-xl font-medium text-fg">
            Competencies
          </h3>
          <ul className="space-y-2">
            {report.competencies.map((c) => (
              <li key={c.name} className="flex items-center justify-between gap-4">
                <span className="text-sm text-muted">{c.name}</span>
                <span className="font-mono text-sm text-fg">
                  {c.score.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <CompetencyChart competencies={report.competencies} />
      </motion.section>

      {/* Annotated transcript */}
      <motion.section
        custom={3}
        variants={stagger}
        initial="hidden"
        animate="show"
        className="space-y-5"
      >
        <h3 className="font-display text-xl font-medium text-fg">
          The transcript, annotated
        </h3>
        <AnnotatedTranscript turns={report.transcript} />
      </motion.section>
    </article>
  );
}

function HighlightColumn({
  tone,
  title,
  items,
  empty,
}: {
  tone: "positive" | "warn";
  title: string;
  items: string[];
  empty: string;
}) {
  const color = tone === "positive" ? "var(--positive)" : "var(--warn)";
  return (
    <div className="rounded-card border border-line bg-surface/40 p-5">
      <h3 className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: color }}
          aria-hidden
        />
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm italic text-faint">{empty}</p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item, i) => (
            <li key={i} className="text-sm leading-snug text-fg">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
