"use client";

// QuestionCard — the hero of the runner. Each new question animates in with a
// deliberate fade + rise, as if the interviewer just asked it. Keyed by turnId
// so every question replays the reveal.
import { motion } from "framer-motion";

interface QuestionCardProps {
  turnId: string;
  question: string;
  difficulty: number;
  index: number;
  isFollowUp: boolean;
}

export default function QuestionCard({
  turnId,
  question,
  difficulty,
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
        <DifficultyMeter value={difficulty} />
      </div>

      <h2 className="font-display text-[1.7rem] font-medium leading-[1.22] tracking-tight text-fg sm:text-4xl sm:leading-[1.18]">
        {question}
      </h2>
    </motion.div>
  );
}

// Five quiet pips; the lit ones read difficulty without nagging.
function DifficultyMeter({ value }: { value: number }) {
  const clamped = Math.max(1, Math.min(5, value));
  return (
    <span
      className="flex items-center gap-1.5"
      role="img"
      aria-label={`Difficulty ${clamped} of 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${
            i < clamped ? "bg-accent" : "bg-line"
          }`}
        />
      ))}
    </span>
  );
}
