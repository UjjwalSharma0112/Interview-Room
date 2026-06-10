"use client";

// Landing — a full editorial scroll on the paper theme. Keeps the original hero,
// then earns the pitch: a real cross-questioning transcript, how it works, a
// report artifact, the three audiences, a closing call, and a footer. Sections
// reveal on scroll (calm, staggered, reduced-motion-aware via MotionConfig).
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Mic,
  GraduationCap,
  Users,
  ArrowRight,
  MessageSquare,
  CornerDownRight,
  FileText,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";

const EASE = [0.22, 1, 0.36, 1] as const;

// Hero entrance (animates on load).
const rise = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: EASE },
  }),
};

// Scroll-reveal wrapper for below-the-fold content.
function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// --- content ---------------------------------------------------------------

const EXCHANGE = [
  { role: "interviewer", text: "Tell me about a project you&apos;re proud of.", followUp: false },
  { role: "candidate", text: "I built the payments dashboard. It was a big project and it went really well." },
  { role: "interviewer", text: "Define “went really well.” What did you actually measure?", followUp: true },
  { role: "candidate", text: "Users liked it. Engagement was up." },
  { role: "interviewer", text: "Up by how much, against what baseline?", followUp: true },
  { role: "candidate", text: "I… don&apos;t have the exact number on hand." },
] as const;

const BEATS = [
  { n: "01", title: "Ask", icon: MessageSquare, desc: "A focused interviewer opens with a real question for your target role." },
  { n: "02", title: "Probe", icon: CornerDownRight, desc: "It follows up on vague answers — pushing for specifics, numbers, and trade-offs." },
  { n: "03", title: "Honest report", icon: FileText, desc: "You leave with scored competencies and a clear read on where you cracked." },
];

const COMPETENCIES = [
  { name: "Communication", score: 3.6 },
  { name: "Technical depth", score: 3.0 },
  { name: "Problem solving", score: 3.3 },
  { name: "Ownership", score: 3.5 },
  { name: "Resilience under probing", score: 2.6 },
];

const AUDIENCES = [
  { href: "/practice", title: "Candidates", line: "Rehearse under real pressure and fix the answers that fall apart.", icon: Mic },
  { href: "/cohort", title: "Institutions", line: "See a whole cohort&apos;s readiness and who still needs another rep.", icon: GraduationCap },
  { href: "/screen", title: "Recruiters", line: "Read honest, annotated reports instead of guessing from a resume.", icon: Users },
];

// --- page ------------------------------------------------------------------

export default function Home() {
  return (
    <>
      <SiteHeader active="/" />
      <main className="flex-1">
        <Hero />
        <Transcript />
        <HowItWorks />
        <ReportPreview />
        <Audiences />
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}

function Hero() {
  return (
    <section className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-24">
      <motion.p
        custom={0}
        variants={rise}
        initial="hidden"
        animate="show"
        className="font-mono text-xs uppercase tracking-[0.24em] text-accent"
      >
        The quiet interview room
      </motion.p>
      <motion.h1
        custom={1}
        variants={rise}
        initial="hidden"
        animate="show"
        className="mt-5 max-w-3xl font-display text-5xl font-medium leading-[1.05] tracking-tight text-fg sm:text-7xl"
      >
        Practice the part that&apos;s actually hard — the follow-ups.
      </motion.h1>
      <motion.p
        custom={2}
        variants={rise}
        initial="hidden"
        animate="show"
        className="mt-6 max-w-xl text-lg leading-relaxed text-muted"
      >
        One focused interviewer asks, listens, and pushes on what you say — then
        hands you an honest report on where you held up and where you cracked.
      </motion.p>
      <motion.div custom={3} variants={rise} initial="hidden" animate="show" className="mt-9">
        <Link
          href="/practice"
          className="inline-flex items-center gap-2 rounded-pill bg-accent px-6 py-3 font-medium text-accent-contrast transition-transform hover:-translate-y-0.5"
        >
          Enter the room
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </motion.div>
    </section>
  );
}

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Reveal>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
        <span className="kicker-dot" />
        {kicker}
      </p>
      <h2 className="mt-3 max-w-2xl font-display text-3xl font-medium leading-tight tracking-tight text-fg sm:text-4xl">
        {title}
      </h2>
    </Reveal>
  );
}

function Transcript() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-28">
        <SectionHeading
          kicker="Product, in action"
          title="It doesn&apos;t take your first answer at face value."
        />
        <Reveal delay={0.05} className="mt-10 max-w-2xl">
          <ol className="space-y-7">
            {EXCHANGE.map((turn, i) =>
              turn.role === "interviewer" ? (
                <li
                  key={i}
                  className={
                    turn.followUp ? "border-l-2 border-accent pl-5" : "pl-5"
                  }
                >
                  <p
                    className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
                      turn.followUp ? "text-accent" : "text-faint"
                    }`}
                  >
                    {turn.followUp ? "Following up" : "Interviewer"}
                  </p>
                  <p className="mt-2 font-display text-xl font-medium leading-snug text-fg sm:text-2xl">
                    {turn.text}
                  </p>
                </li>
              ) : (
                <li key={i} className="pl-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
                    Candidate
                  </p>
                  <p className="mt-1.5 leading-relaxed text-muted">“{turn.text}”</p>
                </li>
              ),
            )}
          </ol>
          <p className="mt-8 max-w-xl text-sm leading-relaxed text-faint">
            Three questions in, the gap is obvious — and that&apos;s the point. The
            interview finds the soft spots a single question never would.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="bg-surface">
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-28">
        <SectionHeading kicker="How it works" title="Ask. Probe. Then tell you the truth." />
        <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {BEATS.map((beat, i) => (
            <Reveal key={beat.n} delay={i * 0.1}>
              <div
                className={
                  i > 0 ? "sm:border-l sm:border-line sm:pl-8" : undefined
                }
              >
                <div className="flex items-center gap-3">
                  <beat.icon className="h-5 w-5 text-accent" aria-hidden />
                  <span className="font-mono text-sm text-faint">{beat.n}</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-medium text-fg">
                  {beat.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted">{beat.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReportPreview() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-28">
        <SectionHeading
          kicker="The report"
          title="An honest read, not a participation trophy."
        />
        <Reveal delay={0.05} className="mt-10">
          <div className="overflow-hidden rounded-card border border-line bg-surface shadow-soft">
            {/* Artifact header */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-6 py-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
                Interview report · Backend Engineer
              </span>
              <span className="font-mono text-3xl font-semibold leading-none text-fg">
                3.4<span className="text-lg text-faint">/5</span>
              </span>
            </div>

            <div className="grid gap-8 px-6 py-7 lg:grid-cols-[1.1fr_1fr]">
              {/* Competency bars */}
              <ul className="space-y-3.5">
                {COMPETENCIES.map((c) => (
                  <li key={c.name} className="flex items-center gap-4">
                    <span className="w-44 shrink-0 text-sm text-muted">{c.name}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-pill bg-line">
                      <span
                        className="block h-full rounded-pill bg-accent"
                        style={{ width: `${(c.score / 5) * 100}%` }}
                      />
                    </span>
                    <span className="w-8 text-right font-mono text-sm text-fg">
                      {c.score.toFixed(1)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Held up vs cracked */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 lg:gap-4">
                <Highlight
                  tone="positive"
                  title="Held up"
                  items={["Owned the project end to end", "Reasoned about trade-offs"]}
                />
                <Highlight
                  tone="warn"
                  title="Cracked under follow-ups"
                  items={["No measured baseline", "Vague on personal contribution"]}
                />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Highlight({
  tone,
  title,
  items,
}: {
  tone: "positive" | "warn";
  title: string;
  items: string[];
}) {
  const color = tone === "positive" ? "var(--positive)" : "var(--warn)";
  return (
    <div>
      <h4 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden />
        {title}
      </h4>
      <ul className="mt-2.5 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="text-sm leading-snug text-fg">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Audiences() {
  return (
    <section className="bg-surface">
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-28">
        <SectionHeading
          kicker="Who it&apos;s for"
          title="One engine, three rooms."
        />
        <div className="mt-12 grid gap-px sm:grid-cols-3">
          {AUDIENCES.map((a, i) => (
            <Reveal key={a.href} delay={i * 0.1}>
              <Link
                href={a.href}
                className="group flex h-full flex-col gap-3 rounded-card p-6 transition-colors hover:bg-raised"
              >
                <a.icon className="h-6 w-6 text-accent" aria-hidden />
                <span className="font-display text-xl font-medium text-fg">
                  {a.title}
                </span>
                <span className="text-sm leading-relaxed text-muted">{a.line}</span>
                <span className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-faint transition-colors group-hover:text-accent">
                  Open
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-28">
        <Reveal className="flex flex-col items-center rounded-card border border-line bg-surface px-6 py-14 text-center sm:py-20">
          <h2 className="max-w-2xl font-display text-4xl font-medium leading-tight tracking-tight text-fg sm:text-5xl">
            Sit down. Let&apos;s see how you hold up.
          </h2>
          <p className="mt-4 max-w-md text-muted">
            No account needed to look around — but the room is more useful when
            it remembers you.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/practice"
              className="inline-flex items-center gap-2 rounded-pill bg-accent px-6 py-3 font-medium text-accent-contrast transition-transform hover:-translate-y-0.5"
            >
              Enter the room
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/signup"
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-6 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight text-fg">
            Interview Room
          </p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
            Practice the follow-ups. Leave with an honest read.
          </p>
        </div>

        <FooterCol
          heading="Surfaces"
          links={[
            { href: "/practice", label: "Practice" },
            { href: "/cohort", label: "Cohort" },
            { href: "/screen", label: "Screen" },
          ]}
        />
        <FooterCol
          heading="Company"
          links={[
            { href: "#", label: "About" },
            { href: "#", label: "Privacy" },
            { href: "#", label: "Terms" },
          ]}
        />
      </div>
      <div className="mx-auto w-full max-w-5xl px-6 pb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
          © 2026 Interview Room · A calm place to get interview-ready
        </p>
      </div>
    </footer>
  );
}

function FooterCol({
  heading,
  links,
}: {
  heading: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
        {heading}
      </p>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="text-sm text-muted hover:text-fg">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
