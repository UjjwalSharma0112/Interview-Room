import { InMemorySessionStore } from "../session/InMemorySessionStore";
import { InterviewStateMachine } from "./interview.service";
import { InterviewAI } from "../ai/AIProvider";

const store = new InMemorySessionStore();

export const interviewService = new InterviewStateMachine(
  store,
  new InterviewAI(),
);
