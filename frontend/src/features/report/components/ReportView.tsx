"use client";

import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import type { Report } from "../types";

const stagger = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5 },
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
      <motion.header custom={0} variants={stagger} initial="hidden" animate="show" className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-widest text-accent">Interview report</span>
          {onRestart && (
            <button onClick={onRestart} className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-muted">
              <RotateCcw className="h-3.5 w-3.5" /> New interview
            </button>
          )}
        </div>
        <div className="flex items-end gap-5">
          <span className="font-mono text-6xl font-semibold">{report.overallScore.toFixed(1)}<span className="text-2xl text-faint">/10</span></span>
        </div>
        <p className="max-w-2xl text-2xl font-medium">{report.summary}</p>
      </motion.header>

      <section className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-card border border-line bg-surface/40 p-5">
          <h3 className="mb-3 font-mono text-[11px] uppercase text-muted">Strengths</h3>
          <ul className="space-y-2.5">
            {report.strengths.map((s, i) => <li key={i} className="text-sm">{s}</li>)}
          </ul>
        </div>
        <div className="rounded-card border border-line bg-surface/40 p-5">
          <h3 className="mb-3 font-mono text-[11px] uppercase text-muted">Improvements</h3>
          <ul className="space-y-2.5">
            {report.improvements.map((im, i) => <li key={i} className="text-sm">{im}</li>)}
          </ul>
        </div>
      </section>

      <section className="space-y-5">
        <h3 className="text-xl font-medium">Detailed Feedback</h3>
        <div className="space-y-6">
          {report.perQuestion.map((q) => (
            <div key={q.questionIndex} className="rounded-card border border-line p-5">
              <p className="mb-2 font-medium">Q{q.questionIndex + 1}: {q.question}</p>
              <div className="flex gap-4 text-sm text-muted">
                <span>Score: {q.score}/10</span>
                <span>Follow-ups: {q.followUpCount}</span>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-mono uppercase text-accent mb-1">Gaps</p>
                  <ul className="list-disc list-inside text-sm">
                    {q.gaps.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-mono uppercase text-positive mb-1">Strengths</p>
                  <ul className="list-disc list-inside text-sm">
                    {q.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
