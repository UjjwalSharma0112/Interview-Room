"use client";

// InterviewRunner — the candidate runner, driven entirely by the session
// machine. It renders one of three phases by the machine's state: setup (INTRO),
// the live interview, or the final report. Feedback is END-ONLY — no inline
// hints between questions. Remounting on a new runId resets the machine for a
// fresh interview.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMachine } from "@xstate/react";
import { sessionMachine } from "../machine/sessionMachine";
import SetupPanel from "./SetupPanel";
import QuestionCard from "./QuestionCard";
import AnswerInput from "./AnswerInput";
import ThinkingIndicator from "./ThinkingIndicator";
import LiveTranscript from "./LiveTranscript";
import InterviewProgress from "./InterviewProgress";
import ReportView from "@/features/report/components/ReportView";

const PLANNED_QUESTIONS = 6;

export default function InterviewRunner() {
  // Bumping the key remounts the session, resetting the machine cleanly.
  const [runId, setRunId] = useState(0);
  return <Session key={runId} onRestart={() => setRunId((n) => n + 1)} />;
}

function Session({ onRestart }: { onRestart: () => void }) {
  const [snapshot, send] = useMachine(sessionMachine);
  const ctx = snapshot.context;

  // Phase 1 — setup.
  if (snapshot.matches("INTRO")) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <SetupPanel onStart={(config) => send({ type: "START", config })} />
      </div>
    );
  }

  // Phase 3 — the report (shown once the machine reaches feedback/END).
  const reachedEnd = snapshot.matches("FINAL_FEEDBACK") || snapshot.matches("END");
  if (ctx.report && reachedEnd) {
    return <ReportView report={ctx.report} onRestart={onRestart} />;
  }

  // Phase 2 — the live interview.
  const current = ctx.current;
  const isThinking = snapshot.matches("EVALUATING");
  const canAnswer = snapshot.matches("AWAITING_ANSWER");
  const currentTurn = ctx.transcript.find((t) => t.id === current?.turnId);
  const isFollowUp = Boolean(currentTurn?.probeType);
  const past = ctx.transcript.filter((t) => t.id !== current?.turnId);

  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-2xl flex-col gap-8 py-6">
      <InterviewProgress
        current={ctx.questionsAsked}
        planned={PLANNED_QUESTIONS}
        onEnd={() => send({ type: "END" })}
      />

      <div className="flex flex-1 flex-col justify-center gap-8">
        {current && (
          <QuestionCard
            turnId={current.turnId}
            question={current.question}
            difficulty={current.difficulty}
            index={ctx.questionsAsked}
            isFollowUp={isFollowUp}
          />
        )}

        <div className="min-h-[7.5rem]">
          <AnimatePresence mode="wait">
            {isThinking ? (
              <motion.div key="thinking">
                <ThinkingIndicator />
              </motion.div>
            ) : canAnswer ? (
              <motion.div
                key="answer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <AnswerInput
                  disabled={!canAnswer}
                  onSubmit={(answer) => send({ type: "SUBMIT", answer })}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <LiveTranscript turns={past} />

      {ctx.errorMessage && (
        <p role="alert" className="font-mono text-xs text-warn">
          {ctx.errorMessage}
        </p>
      )}
    </div>
  );
}
