import SiteHeader from "@/components/SiteHeader";
import RequireAuth from "@/features/auth/RequireAuth";
import ReportView from "@/features/report/components/ReportView";
import type { Report } from "@/features/report/types";

// Screen — recruiter screening on the light theme. A roster rail plus the
// selected candidate's annotated report. The report uses the same component the
// candidate sees at the end of a run; here it's fed a sample report.
const CANDIDATES = [
  { name: "L. Okafor", role: "Frontend Engineer", score: "4.2", active: true },
  { name: "A. Rahman", role: "Backend Engineer", score: "3.9", active: false },
  { name: "P. Sharma", role: "Data Scientist", score: "3.5", active: false },
];

const SAMPLE_REPORT: Report = {
  targetRole: "Frontend Engineer",
  overall: 4.2,
  summary:
    "A strong, well-evidenced showing. Held composure through the follow-ups and quantified impact without prompting.",
  competencies: [
    { name: "Communication", score: 4.5 },
    { name: "Technical depth", score: 4.0 },
    { name: "Problem solving", score: 4.3 },
    { name: "Ownership", score: 4.4 },
    { name: "Resilience under probing", score: 3.8 },
  ],
  highlights: {
    heldUp: [
      "Walk me through a production issue you owned end to end.",
      "What would have happened if you'd made the opposite call?",
    ],
    cracked: ["Quantify the impact. How did you know it actually worked?"],
  },
  transcript: [
    {
      turnId: "s1",
      question: "Tell me about a project you're genuinely proud of.",
      answer:
        "I rebuilt our checkout flow as a state machine, cut drop-off by 18%, and shipped it behind a flag across three weeks.",
      difficulty: 1,
      isFollowUp: false,
      heldUp: true,
      note: "A structured, specific answer that set up the thread well.",
    },
    {
      turnId: "s2",
      question: "What would have happened if you'd made the opposite call?",
      answer:
        "We'd have shipped faster but carried a fragile imperative flow — the regression rate on edits would likely have doubled.",
      difficulty: 2,
      isFollowUp: true,
      heldUp: true,
      note: "Stayed concrete under pressure and reasoned about the counterfactual.",
    },
    {
      turnId: "s3",
      question: "Quantify the impact. How did you know it actually worked?",
      answer: "Conversion went up and the team was happy with it.",
      difficulty: 3,
      isFollowUp: true,
      heldUp: false,
      note: "The follow-up exposed thin ground — the claim lacked a measured baseline.",
    },
  ],
};

export default function ScreenPage() {
  return (
    <>
      <SiteHeader active="/screen" />
      <RequireAuth>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <header className="mb-8 space-y-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            Recruiter screening
          </span>
          <h1 className="font-display text-4xl font-medium tracking-tight text-fg">
            Candidate reports
          </h1>
        </header>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside aria-label="Candidates" className="space-y-2">
            {CANDIDATES.map((c) => (
              <div
                key={c.name}
                aria-current={c.active ? "true" : undefined}
                className={`flex items-center justify-between rounded-card border px-4 py-3 ${
                  c.active
                    ? "border-accent bg-accent-soft"
                    : "border-line bg-surface/40"
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-fg">{c.name}</p>
                  <p className="text-xs text-muted">{c.role}</p>
                </div>
                <span className="font-mono text-sm text-fg">{c.score}</span>
              </div>
            ))}
            <p className="px-1 pt-2 text-xs italic text-faint">
              Sample roster — live screening connects later.
            </p>
          </aside>

          <div className="rounded-card border border-line bg-surface/30 px-5 sm:px-8">
            <ReportView report={SAMPLE_REPORT} />
          </div>
        </div>
      </main>
      </RequireAuth>
    </>
  );
}
