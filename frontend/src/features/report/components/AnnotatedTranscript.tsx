"use client";

// AnnotatedTranscript — the interview replayed with an editorial note on each
// exchange, and a clear marker for where the candidate held up vs. cracked
// under a follow-up.
import { Check, AlertTriangle } from "lucide-react";
import type { ReportTurn } from "../types";

export default function AnnotatedTranscript({ turns }: { turns: ReportTurn[] }) {
  return (
    <ol className="space-y-px">
      {turns.map((turn, i) => (
        <li
          key={turn.turnId}
          className="relative border-l-2 py-5 pl-5"
          style={{
            borderColor: turn.heldUp ? "var(--positive)" : "var(--warn)",
          }}
        >
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              {turn.isFollowUp ? "Follow-up" : `Q${String(i + 1).padStart(2, "0")}`}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-pill px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
              style={{
                color: turn.heldUp ? "var(--positive)" : "var(--warn)",
                background: "var(--accent-soft)",
              }}
            >
              {turn.heldUp ? (
                <Check className="h-3 w-3" aria-hidden />
              ) : (
                <AlertTriangle className="h-3 w-3" aria-hidden />
              )}
              {turn.heldUp ? "Held up" : "Cracked"}
            </span>
          </div>

          <p className="font-display text-base leading-snug text-fg">
            {turn.question}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {turn.answer || (
              <span className="italic text-faint">No answer recorded.</span>
            )}
          </p>
          <p className="mt-2 text-sm italic leading-relaxed text-faint">
            {turn.note}
          </p>
        </li>
      ))}
    </ol>
  );
}
