// Shared TypeScript types for the AI Mock Interview app.
//
// This file is the single source of truth for the interview domain model and
// the WebSocket message contract. The client and server must agree on the
// message shapes defined here — never send an ad-hoc message shape.

// ---------------------------------------------------------------------------
// Domain model
// ---------------------------------------------------------------------------

// The interview finite-state-machine states. The session machine (client) and
// the server both transition through these.
export type InterviewState =
  | "INTRO"
  | "ASK_QUESTION"
  | "AWAITING_ANSWER"
  | "EVALUATING"
  | "FOLLOW_UP_DECISION"
  | "FOLLOW_UP_QUESTION"
  | "NEXT_QUESTION"
  | "FINAL_FEEDBACK"
  | "END";

// The kind of follow-up probe used to dig into an answer.
export type ProbeType =
  | "depth"
  | "quantification"
  | "justification"
  | "edge_case"
  | "clarification"
  | "challenge"
  | "hypothetical"
  | "star_completion"
  | "trade_off";

// A single question/answer exchange within a session.
export interface Turn {
  id: string;
  question: string;
  answer: string;
  probeType?: ProbeType;
  difficulty: number;
}

// What we know about the candidate so far. This lives in the session machine's
// context — never in UI component state.
export interface CandidateModel {
  strengths: string[];
  gaps: string[];
  openThreads: string[];
  difficultyTolerance: number;
}

// Per-session setup provided when the interview starts.
export interface SessionConfig {
  targetRole: string;
  jobDescription?: string;
}

// ---------------------------------------------------------------------------
// WebSocket message contract
//
// Discriminated unions keyed on `type`. Each variant notes the FSM transition
// it corresponds to.
// ---------------------------------------------------------------------------

// Client → server.
export type ClientMessage =
  // INTRO → ASK_QUESTION: begin the session with the given config.
  | { type: "start_session"; config: SessionConfig }
  // AWAITING_ANSWER → EVALUATING: candidate submits an answer for a turn.
  | { type: "submit_answer"; turnId: string; answer: string }
  // (any) → END: candidate ends the session early.
  | { type: "end_session" };

// Server → client.
export type ServerMessage =
  // ASK_QUESTION: a new question (or follow-up) for the candidate.
  | { type: "question"; turnId: string; question: string; difficulty: number }
  // EVALUATING: interviewer is "thinking" / scoring the last answer.
  | { type: "evaluating" }
  // FINAL_FEEDBACK: the post-interview report (refine `report` in a later prompt).
  | { type: "feedback"; report: unknown }
  // END: the session has finished.
  | { type: "session_ended" }
  // (any) → error surface: something went wrong.
  | { type: "error"; message: string };
