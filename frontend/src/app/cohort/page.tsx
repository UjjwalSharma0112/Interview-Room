import SiteHeader from "@/components/SiteHeader";
import RequireAuth from "@/features/auth/RequireAuth";

// Cohort — a placement-cell dashboard shell on the light/editorial theme. Real
// data lands later; this commits the layout and rhythm: summary stats, a
// readiness distribution, and a roster table.
const STATS = [
  { label: "Candidates", value: "128", note: "in this cohort" },
  { label: "Interviews taken", value: "342", note: "across all roles" },
  { label: "Avg. overall", value: "3.4", note: "out of 5" },
  { label: "Ready", value: "61%", note: "scoring 3.5+" },
];

// Placeholder readiness bands (share of the cohort in each).
const BANDS = [
  { label: "Strong (4–5)", share: 28 },
  { label: "Ready (3.5–4)", share: 33 },
  { label: "Developing (2.5–3.5)", share: 27 },
  { label: "Early (<2.5)", share: 12 },
];

const ROSTER = [
  { name: "A. Rahman", role: "Backend Engineer", sessions: 4, score: "3.9" },
  { name: "P. Sharma", role: "Data Scientist", sessions: 3, score: "3.5" },
  { name: "L. Okafor", role: "Frontend Engineer", sessions: 5, score: "4.2" },
  { name: "M. Chen", role: "Product Manager", sessions: 2, score: "2.8" },
  { name: "S. Iyer", role: "Full-Stack Engineer", sessions: 3, score: "3.3" },
];

export default function CohortPage() {
  return (
    <>
      <SiteHeader active="/cohort" />
      <RequireAuth>
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-6 py-10">
        <header className="space-y-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            Placement dashboard
          </span>
          <h1 className="font-display text-4xl font-medium tracking-tight text-fg">
            Cohort readiness
          </h1>
          <p className="max-w-xl text-muted">
            How your class is tracking toward interview-ready. Sample layout —
            live data connects later.
          </p>
        </header>

        <section className="grid gap-px sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-card bg-surface p-5 shadow-soft">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                {s.label}
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-fg">
                {s.value}
              </p>
              <p className="mt-1 text-sm text-muted">{s.note}</p>
            </div>
          ))}
        </section>

        <section className="rounded-card border border-line bg-surface/40 p-6">
          <h2 className="font-display text-xl font-medium text-fg">
            Readiness distribution
          </h2>
          <ul className="mt-5 space-y-3">
            {BANDS.map((b) => (
              <li key={b.label} className="flex items-center gap-4">
                <span className="w-44 shrink-0 text-sm text-muted">{b.label}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-pill bg-line">
                  <span
                    className="block h-full rounded-pill bg-accent"
                    style={{ width: `${b.share}%` }}
                  />
                </span>
                <span className="w-10 text-right font-mono text-sm text-fg">
                  {b.share}%
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-medium text-fg">Roster</h2>
          <div className="overflow-hidden rounded-card border border-line">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-surface text-faint">
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.14em]">
                    Candidate
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.14em]">
                    Target role
                  </th>
                  <th className="px-4 py-3 text-right font-mono text-[11px] font-normal uppercase tracking-[0.14em]">
                    Sessions
                  </th>
                  <th className="px-4 py-3 text-right font-mono text-[11px] font-normal uppercase tracking-[0.14em]">
                    Overall
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROSTER.map((r) => (
                  <tr key={r.name} className="border-t border-line">
                    <td className="px-4 py-3 text-fg">{r.name}</td>
                    <td className="px-4 py-3 text-muted">{r.role}</td>
                    <td className="px-4 py-3 text-right font-mono text-muted">
                      {r.sessions}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-fg">
                      {r.score}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      </RequireAuth>
    </>
  );
}
