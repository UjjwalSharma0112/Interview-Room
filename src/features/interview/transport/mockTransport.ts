// Mock transport — a contract-faithful, in-browser stand-in for the interview
// server. It honors the exact WebSocket message contract (src/lib/types.ts):
//   start_session            -> question
//   submit_answer            -> evaluating, then question (or feedback)
//   after the blueprint ends -> feedback, then session_ended
//   end_session              -> feedback, then session_ended
// Flipping NEXT_PUBLIC_USE_MOCK off swaps in the real socket with no other
// change. Nothing here is product "intelligence" — just canned pacing/data.
import type { ClientMessage, ServerMessage } from "@/lib/types";
import type { Report, ReportTurn } from "@/features/report/types";
import type { InterviewSocket } from "./socket";

const MAX_QUESTIONS = 6;

// Opening questions, one per thread. Varied so a run feels real.
const SEED_QUESTIONS = [
  "Tell me about a project you're genuinely proud of — and your specific role in it.",
  "Walk me through a production issue you owned end to end. What actually broke?",
  "Describe a decision where you traded speed for robustness, or the reverse.",
  "Tell me about a time you disagreed with a teammate on an approach.",
  "What's a piece of work you shipped that you'd build very differently today?",
  "How would you design something to absorb a sudden 10x spike in traffic?",
];

// Follow-up phrasings, used to probe the previous answer.
const FOLLOW_UPS = [
  "Go deeper on that — what specific trade-offs or numbers were involved?",
  "What would have happened if you'd made the opposite call?",
  "Where exactly did that approach start to break down?",
  "Quantify the impact. How did you know it actually worked?",
  "Who disagreed with you, and what was their strongest argument?",
];

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return Math.abs(Math.floor((performance.now() * 1000) % 1e12)).toString(16);
}

interface AskedTurn {
  turnId: string;
  question: string;
  difficulty: number;
  isFollowUp: boolean;
  answer: string;
}

export function createMockSocket(): InterviewSocket {
  let handler: ((msg: ServerMessage) => void) | null = null;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  let targetRole = "this role";
  let questionsAsked = 0;
  let currentDifficulty = 1;
  let threadFollowedUp = false;
  let seedIndex = 0;
  let followUpIndex = 0;
  const asked: AskedTurn[] = [];

  const later = (ms: number, fn: () => void) => {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
  };

  const emit = (msg: ServerMessage) => handler?.(msg);

  const askQuestion = (text: string, difficulty: number, isFollowUp: boolean) => {
    const turnId = makeId();
    currentDifficulty = difficulty;
    questionsAsked += 1;
    asked.push({ turnId, question: text, difficulty, isFollowUp, answer: "" });
    emit({ type: "question", turnId, question: text, difficulty });
  };

  const nextSeed = () => {
    const q = SEED_QUESTIONS[seedIndex % SEED_QUESTIONS.length];
    seedIndex += 1;
    return q;
  };

  const nextFollowUp = () => {
    const q = FOLLOW_UPS[followUpIndex % FOLLOW_UPS.length];
    followUpIndex += 1;
    return q;
  };

  const finish = () => {
    emit({ type: "feedback", report: buildReport(targetRole, asked) });
    later(450, () => emit({ type: "session_ended" }));
  };

  const handleSubmit = (turnId: string, answer: string) => {
    const turn = asked.find((t) => t.turnId === turnId);
    if (turn) turn.answer = answer;

    // EVALUATING: announce the "thinking" state, then respond after a beat.
    later(160, () => emit({ type: "evaluating" }));
    later(1150, () => {
      if (questionsAsked >= MAX_QUESTIONS) {
        finish();
        return;
      }
      if (!threadFollowedUp) {
        // Probe the same thread; raise difficulty.
        threadFollowedUp = true;
        askQuestion(nextFollowUp(), Math.min(5, currentDifficulty + 1), true);
      } else {
        // Open a fresh thread at base difficulty.
        threadFollowedUp = false;
        askQuestion(nextSeed(), 1, false);
      }
    });
  };

  return {
    onMessage(next) {
      handler = next;
    },
    send(msg: ClientMessage) {
      if (msg.type === "start_session") {
        targetRole = msg.config.targetRole || "this role";
        questionsAsked = 0;
        currentDifficulty = 1;
        threadFollowedUp = false;
        seedIndex = 0;
        followUpIndex = 0;
        asked.length = 0;
        later(480, () => askQuestion(nextSeed(), 1, false));
      } else if (msg.type === "submit_answer") {
        handleSubmit(msg.turnId, msg.answer);
      } else if (msg.type === "end_session") {
        later(120, finish);
      }
    },
    close() {
      timers.forEach(clearTimeout);
      timers.clear();
      handler = null;
    },
  };
}

// ---- Canned report synthesis (deterministic, length-based) ---------------

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function buildReport(targetRole: string, asked: AskedTurn[]): Report {
  const transcript: ReportTurn[] = asked.map((t) => {
    const words = wordCount(t.answer);
    // Follow-ups demand more substance to count as "held up".
    const bar = t.isFollowUp ? 28 : 18;
    const heldUp = words >= bar;
    const note = noteFor(t.isFollowUp, heldUp, words);
    return {
      turnId: t.turnId,
      question: t.question,
      answer: t.answer,
      difficulty: t.difficulty,
      isFollowUp: t.isFollowUp,
      heldUp,
      note,
    };
  });

  const answered = transcript.filter((t) => wordCount(t.answer) > 0);
  const avg =
    answered.length === 0
      ? 0
      : answered.reduce((sum, t) => sum + Math.min(1, wordCount(t.answer) / 55), 0) /
        answered.length;

  const base = 1.6 + avg * 3; // roughly 1.6..4.6
  const score = (offset: number) =>
    Math.max(1, Math.min(5, Number((base + offset).toFixed(1))));

  const competencies = [
    { name: "Communication", score: score(0.4) },
    { name: "Technical depth", score: score(-0.3) },
    { name: "Problem solving", score: score(0.1) },
    { name: "Ownership", score: score(0.2) },
    { name: "Resilience under probing", score: score(-0.5) },
  ];

  const overall = Number(
    (competencies.reduce((s, c) => s + c.score, 0) / competencies.length).toFixed(1),
  );

  const heldUp = transcript
    .filter((t) => t.heldUp)
    .map((t) => shorten(t.question));
  const cracked = transcript
    .filter((t) => t.isFollowUp && !t.heldUp)
    .map((t) => shorten(t.question));

  return {
    summary: summaryFor(targetRole, overall, cracked.length),
    overall,
    targetRole,
    competencies,
    transcript,
    highlights: { heldUp, cracked },
  };
}

function noteFor(isFollowUp: boolean, heldUp: boolean, words: number): string {
  if (words === 0) return "No answer was recorded for this exchange.";
  if (isFollowUp && heldUp)
    return "Stayed concrete under pressure and added real detail when pushed.";
  if (isFollowUp && !heldUp)
    return "The follow-up exposed thin ground — the answer leaned on generalities.";
  if (heldUp) return "A structured, specific answer that set up the thread well.";
  return "Covered the basics but stopped short of concrete evidence.";
}

function summaryFor(role: string, overall: number, crackedCount: number): string {
  const standing =
    overall >= 4
      ? "a strong, well-evidenced showing"
      : overall >= 3
        ? "a solid baseline with clear room to sharpen"
        : "an early-stage attempt that needs more concrete detail";
  const probe =
    crackedCount === 0
      ? "You held your ground when answers were probed."
      : `You held up on the openers but lost footing on ${crackedCount} follow-up${crackedCount > 1 ? "s" : ""}.`;
  return `For the ${role} interview, this was ${standing}. ${probe}`;
}

function shorten(question: string): string {
  const clean = question.replace(/\s+/g, " ").trim();
  return clean.length > 64 ? `${clean.slice(0, 61)}…` : clean;
}
