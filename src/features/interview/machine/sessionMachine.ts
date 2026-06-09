// sessionMachine — the interview's finite state machine (XState v5).
//
// It mirrors the FSM exactly:
//   INTRO → ASK_QUESTION → AWAITING_ANSWER → EVALUATING → FOLLOW_UP_DECISION
//        → (FOLLOW_UP_QUESTION | NEXT_QUESTION → loop to ASK_QUESTION)
//        → FINAL_FEEDBACK → END
//
// The machine is the brain: it reacts to ServerMessages and emits
// ClientMessages using the exact contract in src/lib/types.ts, via an invoked
// transport actor. The candidate model lives in machine CONTEXT. UI-only state
// (open panels, input focus, etc.) is intentionally NOT modeled here — state is
// "where we are in the interview", nothing more.
//
// Follow-up vs. new-thread: the `question` contract message carries no such
// flag, so the machine INFERS a follow-up when the incoming difficulty rises
// above the previous question's (the transport raises difficulty on follow-ups
// and resets it for new threads). Both branches loop back to ASK_QUESTION.
import { assign, fromCallback, raise, sendTo, setup } from "xstate";
import type {
  CandidateModel,
  ClientMessage,
  ServerMessage,
  SessionConfig,
  Turn,
} from "@/lib/types";
import { asReport, type Report } from "@/features/report/types";
import { connect } from "../transport/socket";

export interface CurrentQuestion {
  turnId: string;
  question: string;
  difficulty: number;
}

export interface SessionContext {
  config: SessionConfig | null;
  candidateModel: CandidateModel;
  transcript: Turn[];
  current: CurrentQuestion | null;
  // The next question, stashed during EVALUATING and replayed into ASK_QUESTION
  // after passing through the follow-up decision.
  pendingMsg: Extract<ServerMessage, { type: "question" }> | null;
  pendingFollowUp: boolean;
  prevDifficulty: number;
  questionsAsked: number;
  report: Report | null;
  errorMessage: string | null;
}

export type SessionEvent =
  | { type: "START"; config: SessionConfig }
  | { type: "SUBMIT"; answer: string }
  | { type: "END" }
  | { type: "FROM_SERVER"; msg: ServerMessage };

// Events the transport actor accepts from the machine.
type TransportEvent = { type: "TO_SERVER"; msg: ClientMessage };

// The transport bridge: forwards ServerMessages up as FROM_SERVER events, and
// forwards TO_SERVER events down to the socket. connect() picks mock vs. real.
const transportLogic = fromCallback<TransportEvent>(({ sendBack, receive }) => {
  const socket = connect();
  socket.onMessage((msg) => sendBack({ type: "FROM_SERVER", msg }));
  receive((event) => {
    if (event.type === "TO_SERVER") socket.send(event.msg);
  });
  return () => socket.close();
});

const initialCandidateModel: CandidateModel = {
  strengths: [],
  gaps: [],
  openThreads: [],
  difficultyTolerance: 1,
};

const initialContext: SessionContext = {
  config: null,
  candidateModel: initialCandidateModel,
  transcript: [],
  current: null,
  pendingMsg: null,
  pendingFollowUp: false,
  prevDifficulty: 0,
  questionsAsked: 0,
  report: null,
  errorMessage: null,
};

export const sessionMachine = setup({
  types: {
    context: {} as SessionContext,
    events: {} as SessionEvent,
  },
  actors: {
    transport: transportLogic,
  },
  guards: {
    isQuestion: ({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "question",
    isEvaluating: ({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "evaluating",
    isFeedback: ({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "feedback",
    isSessionEnded: ({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "session_ended",
    isError: ({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "error",
    // Inferred follow-up: difficulty rose above the previous question's.
    isFollowUp: ({ context }) =>
      context.pendingMsg != null &&
      context.questionsAsked > 0 &&
      context.pendingMsg.difficulty > context.prevDifficulty,
  },
  actions: {
    assignConfig: assign(({ event }) =>
      event.type === "START" ? { config: event.config } : {},
    ),
    sendStart: sendTo("transport", ({ context }) => ({
      type: "TO_SERVER" as const,
      msg: {
        type: "start_session",
        config: context.config as SessionConfig,
      } satisfies ClientMessage,
    })),
    recordAnswer: assign(({ context, event }) => {
      if (event.type !== "SUBMIT") return {};
      const transcript = context.transcript.slice();
      const lastIndex = transcript.length - 1;
      if (lastIndex >= 0) {
        transcript[lastIndex] = { ...transcript[lastIndex], answer: event.answer };
      }
      return { transcript };
    }),
    sendAnswer: sendTo("transport", ({ context, event }) => ({
      type: "TO_SERVER" as const,
      msg: {
        type: "submit_answer",
        turnId: context.current?.turnId ?? "",
        answer: event.type === "SUBMIT" ? event.answer : "",
      } satisfies ClientMessage,
    })),
    sendEnd: sendTo("transport", () => ({
      type: "TO_SERVER" as const,
      msg: { type: "end_session" } satisfies ClientMessage,
    })),
    storePending: assign(({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "question"
        ? { pendingMsg: event.msg }
        : {},
    ),
    markFollowUp: assign({ pendingFollowUp: true }),
    markNewThread: assign({ pendingFollowUp: false }),
    // Replay the stashed question into ASK_QUESTION so a single handler commits
    // every question (first one and looped ones alike).
    raisePending: raise(({ context }) => ({
      type: "FROM_SERVER" as const,
      msg: context.pendingMsg as ServerMessage,
    })),
    commitQuestion: assign(({ context, event }) => {
      if (!(event.type === "FROM_SERVER" && event.msg.type === "question")) {
        return {};
      }
      const q = event.msg;
      const isFollow = context.pendingFollowUp;
      const turn: Turn = {
        id: q.turnId,
        question: q.question,
        answer: "",
        difficulty: q.difficulty,
        probeType: isFollow ? "depth" : undefined,
      };
      const openThreads = isFollow
        ? [...context.candidateModel.openThreads, q.question]
        : context.candidateModel.openThreads;
      return {
        current: {
          turnId: q.turnId,
          question: q.question,
          difficulty: q.difficulty,
        },
        transcript: [...context.transcript, turn],
        questionsAsked: context.questionsAsked + 1,
        prevDifficulty: q.difficulty,
        pendingFollowUp: false,
        pendingMsg: null,
        candidateModel: {
          ...context.candidateModel,
          openThreads,
          difficultyTolerance: Math.max(
            context.candidateModel.difficultyTolerance,
            q.difficulty,
          ),
        },
      };
    }),
    storeReport: assign(({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "feedback"
        ? { report: asReport(event.msg.report) }
        : {},
    ),
    setError: assign(({ event }) =>
      event.type === "FROM_SERVER" && event.msg.type === "error"
        ? { errorMessage: event.msg.message }
        : {},
    ),
  },
}).createMachine({
  id: "interviewSession",
  initial: "INTRO",
  context: initialContext,
  // The transport lives for the whole session.
  invoke: { id: "transport", src: "transport" },
  // Surface a server error from any state without changing the flow.
  on: {
    FROM_SERVER: { guard: "isError", actions: "setError" },
  },
  states: {
    INTRO: {
      on: {
        START: {
          target: "ASK_QUESTION",
          actions: ["assignConfig", "sendStart"],
        },
      },
    },
    ASK_QUESTION: {
      on: {
        FROM_SERVER: {
          guard: "isQuestion",
          actions: "commitQuestion",
          target: "AWAITING_ANSWER",
        },
        END: { actions: "sendEnd", target: "EVALUATING" },
      },
    },
    AWAITING_ANSWER: {
      on: {
        SUBMIT: {
          actions: ["recordAnswer", "sendAnswer"],
          target: "EVALUATING",
        },
        END: { actions: "sendEnd", target: "EVALUATING" },
      },
    },
    EVALUATING: {
      on: {
        FROM_SERVER: [
          // "evaluating" just confirms the thinking state — no transition.
          { guard: "isEvaluating" },
          {
            guard: "isQuestion",
            actions: "storePending",
            target: "FOLLOW_UP_DECISION",
          },
          {
            guard: "isFeedback",
            actions: "storeReport",
            target: "FINAL_FEEDBACK",
          },
        ],
      },
    },
    FOLLOW_UP_DECISION: {
      always: [
        { guard: "isFollowUp", target: "FOLLOW_UP_QUESTION" },
        { target: "NEXT_QUESTION" },
      ],
    },
    FOLLOW_UP_QUESTION: {
      entry: ["markFollowUp", "raisePending"],
      always: { target: "ASK_QUESTION" },
    },
    NEXT_QUESTION: {
      entry: ["markNewThread", "raisePending"],
      always: { target: "ASK_QUESTION" },
    },
    FINAL_FEEDBACK: {
      on: {
        FROM_SERVER: { guard: "isSessionEnded", target: "END" },
      },
    },
    END: { type: "final" },
  },
});
