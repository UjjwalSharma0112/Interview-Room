"use client";

// QuestionCard — the hero of the runner. Each new question animates in with a
// deliberate fade + rise, as if the interviewer just asked it. Keyed by turnId
// so every question replays the reveal.
import { motion } from "framer-motion";

interface QuestionCardProps {
  turnId: string;
  question: string;
  index: number;
  isFollowUp: boolean;
}

export default function QuestionCard({
  turnId,
  question,
  index,
  isFollowUp,
}: QuestionCardProps) {
  return (
    <motion.div
      key={turnId}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }}
      className="relative"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
          {isFollowUp ? "Follow-up" : `Question ${String(index).padStart(2, "0")}`}
        </span>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <h2 className="font-display text-[1.7rem] font-medium leading-[1.22] tracking-tight text-fg sm:text-4xl sm:leading-[1.18]">
        {question}
      </h2>
    </motion.div>
  );
}
