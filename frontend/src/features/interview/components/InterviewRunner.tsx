"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { interviewClient } from "../interviewClient";
import type { SessionConfig, FeedbackResponse, Turn } from "@/lib/types";
import SetupPanel from "./SetupPanel";
import QuestionCard from "./QuestionCard";
import AnswerInput from "./AnswerInput";
import ThinkingIndicator from "./ThinkingIndicator";
import LiveTranscript from "./LiveTranscript";
import InterviewProgress from "./InterviewProgress";
import ReportView from "@/features/report/components/ReportView";

type Phase = "INTRO" | "INTERVIEW" | "REPORT";

export default function InterviewRunner() {
  const [phase, setPhase] = useState<Phase>("INTRO");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<{ question: string; questionNumber: number } | null>(null);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [isThinking, setIsThinking] = useState(false);
  const [transcript, setTranscript] = useState<Turn[]>([]);
  const [report, setReport] = useState<FeedbackResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStart(config: SessionConfig) {
    try {
      const res = await interviewClient.start(config);
      setSessionId(res.sessionId);
      setCurrentQuestion({ question: res.question, questionNumber: res.questionNumber });
      setTotalQuestions(res.totalQuestions);
      setPhase("INTERVIEW");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    }
  }

  async function handleSubmit(answer: string) {
    if (!sessionId || !currentQuestion) return;
    
    // Optimistically add the current question + answer to transcript
    const currentTurn: Turn = {
      question: currentQuestion.question,
      answer,
      questionNumber: currentQuestion.questionNumber,
      type: "question", // default, will be updated if needed
    };
    setTranscript((prev) => [...prev, currentTurn]);
    setIsThinking(true);

    try {
      const res = await interviewClient.answer(sessionId, answer);
      if (res.type === "end" || res.isFinal) {
        const feedback = await interviewClient.getFeedback(sessionId);
        setReport(feedback);
        setPhase("REPORT");
      } else {
        setCurrentQuestion({ 
          question: res.question!, 
          questionNumber: res.questionNumber! 
        });
        setTotalQuestions(res.totalQuestions);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    } finally {
      setIsThinking(false);
    }
  }

  if (phase === "INTRO") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <SetupPanel onStart={handleStart} />
      </div>
    );
  }

  if (phase === "REPORT" && report) {
    return <ReportView report={report} onRestart={() => window.location.reload()} />;
  }

  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-2xl flex-col gap-8 py-6">
      <InterviewProgress
        current={currentQuestion?.questionNumber ?? 0}
        planned={totalQuestions}
        onEnd={() => setPhase("REPORT")}
      />

      <div className="flex flex-1 flex-col justify-center gap-8">
        {currentQuestion && (
          <QuestionCard
            turnId={currentQuestion.questionNumber.toString()}
            question={currentQuestion.question}
            index={currentQuestion.questionNumber}
            isFollowUp={false} // Simplification
          />
        )}

        <div className="min-h-[7.5rem]">
          <AnimatePresence mode="wait">
            {isThinking ? (
              <motion.div key="thinking">
                <ThinkingIndicator />
              </motion.div>
            ) : (
              <motion.div
                key="answer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <AnswerInput
                  disabled={isThinking}
                  onSubmit={handleSubmit}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <LiveTranscript turns={transcript} />

      {error && (
        <p role="alert" className="font-mono text-xs text-warn text-center">
          {error}
        </p>
      )}
    </div>
  );
}
