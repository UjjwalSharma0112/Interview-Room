// Report shapes for the post-interview screen.
//
// The WebSocket contract types the `feedback.report` field as `unknown` on
// purpose (it is refined here, on the consuming side). The mock transport
// produces this exact shape; a real backend must produce it too. Keep neutral,
// product-domain language only.

// A single scored competency, 0..5.
export interface CompetencyScore {
  name: string;
  score: number;
}

// One annotated exchange in the post-interview transcript.
export interface ReportTurn {
  turnId: string;
  question: string;
  answer: string;
  difficulty: number;
  // A follow-up probes the previous answer rather than opening a new thread.
  isFollowUp: boolean;
  // Whether the candidate held up on this exchange (vs cracked under pressure).
  heldUp: boolean;
  // A short editorial note on the exchange.
  note: string;
}

export interface Report {
  // One- or two-sentence editorial summary.
  summary: string;
  // Overall score, 0..5.
  overall: number;
  // The role this interview targeted.
  targetRole: string;
  competencies: CompetencyScore[];
  transcript: ReportTurn[];
  // "Where you held up vs. where you cracked under follow-ups."
  highlights: {
    heldUp: string[];
    cracked: string[];
  };
}

// Narrow an unknown payload (contract `report` is `unknown`) to a Report.
export function asReport(value: unknown): Report | null {
  if (value && typeof value === "object" && "competencies" in value) {
    return value as Report;
  }
  return null;
}
