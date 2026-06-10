import type { QuestionRecord } from "../types/index";

export interface AICall {
  system: string;
  prompt: string;
  json: boolean;
}

export interface PromptDomainConfig {
  interviewType: string;
  interviewerRole: string;
  contextLabel: string;
  questionFocusAreas: string[];
  reportPerformanceLabel: string;
}

export const TECH_INTERVIEW_PROMPT_DOMAIN: PromptDomainConfig = {
  interviewType: "structured tech interview",
  interviewerRole: "experienced technical interviewer",
  contextLabel: "candidate-provided interview context",
  questionFocusAreas: [
    "Their stated topics, preferences, and experience level",
    "Core concepts behind the requested interview areas",
    "Practical problem solving and trade-off reasoning",
    "Edge cases, constraints, and operational concerns where relevant",
    "How they compare alternatives and justify technical choices",
  ],
  reportPerformanceLabel: "technical interview performance",
};

const DIFFICULTY_CONTEXT = {
  easy: "The candidate is a junior engineer or student. Keep questions foundational.",
  medium: "The candidate is a mid-level engineer with 2-4 years experience.",
  hard: "The candidate is a senior engineer. Probe deep trade-offs and edge cases.",
};

function difficultyContext(difficulty: string): string {
  return (
    DIFFICULTY_CONTEXT[difficulty as keyof typeof DIFFICULTY_CONTEXT] ??
    "Adapt the depth of the interview to the stated difficulty."
  );
}

function formatCandidateContext(
  interviewContext: string,
  domain: PromptDomainConfig,
): string {
  return `The candidate has provided the following ${domain.contextLabel}. It may include extracted PDF text, preferred topics, role goals, constraints, or areas they want to be interviewed on:\n\`\`\`text\n${interviewContext}\n\`\`\``;
}

function formatFocusAreas(domain: PromptDomainConfig): string {
  return domain.questionFocusAreas
    .map((focusArea, index) => `${index + 1}. ${focusArea}`)
    .join("\n");
}

function formatHistory(history: QuestionRecord[]): string {
  return history
    .map((r, i) => {
      const followUpLines = r.followUps
        .map(
          (f, j) =>
            `  Follow-up ${j + 1}: ${f.question}\n  Answer: ${f.answer}`,
        )
        .join("\n");

      return [
        `Q${i + 1}: ${r.question}`,
        `Answer: ${r.answer}`,
        followUpLines,
        `Score: ${r.evaluation?.score ?? "N/A"}/10`,
        `Strengths: ${r.evaluation?.strengths.join(", ") ?? "-"}`,
        `Gaps: ${r.evaluation?.gaps.join(", ") ?? "-"}`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}

export function buildIntroPrompt(
  topic: string,
  difficulty: string,
  interviewContext: string,
  questionCount: number,
  domain = TECH_INTERVIEW_PROMPT_DOMAIN,
): AICall {
  return {
    system: `You are an ${domain.interviewerRole} conducting a ${domain.interviewType}.
Be professional but conversational. Do not ask any questions yet; this is only the introduction.`,
    prompt: `${formatCandidateContext(interviewContext, domain)}

Topic: ${topic}
Difficulty: ${difficulty} - ${difficultyContext(difficulty)}

Write a short interview introduction (3-4 sentences):
- Acknowledge the candidate's provided interview context
- Frame what the interview will cover based on the topic, preferences, and context
- Set expectations (you will ask ${questionCount} questions, they should think out loud)
- Keep it encouraging but professional`,
    json: false,
  };
}

export function buildQuestionsPrompt(
  topic: string,
  difficulty: string,
  interviewContext: string,
  count: number,
  domain = TECH_INTERVIEW_PROMPT_DOMAIN,
): AICall {
  return {
    system: `You are an ${domain.interviewerRole} conducting a ${domain.interviewType}.
You must return ONLY a JSON array of strings; no markdown, no explanation, no preamble.`,
    prompt: `${formatCandidateContext(interviewContext, domain)}

Topic: ${topic}
Difficulty: ${difficulty} - ${difficultyContext(difficulty)}

Generate exactly ${count} interview questions tailored to this candidate's requested interview context.
Questions should progress from broad understanding to deeper reasoning:
${formatFocusAreas(domain)}

Rules:
- Each question must be grounded in the topic or candidate-provided context
- No generic questions that ignore the candidate's requested areas
- Each question must be answerable verbally
- Difficulty: ${difficulty}

Return format: ["question 1", "question 2", ...]`,
    json: true,
  };
}

export function buildAnswerEvaluationPrompt(
  question: string,
  answer: string,
  followUps: Array<{ question: string; answer: string }>,
  topic: string,
  interviewContext: string,
  domain = TECH_INTERVIEW_PROMPT_DOMAIN,
): AICall {
  const followUpContext =
    followUps.length > 0
      ? `\nFollow-up exchanges so far:\n${followUps
          .map(
            (f, i) =>
              `Follow-up ${i + 1}: ${f.question}\nAnswer: ${f.answer}`,
          )
          .join("\n")}`
      : "";

  return {
    system: `You are an ${domain.interviewerRole} evaluating a candidate answer.
You must return ONLY valid JSON; no markdown, no explanation, no preamble.`,
    prompt: `${formatCandidateContext(interviewContext, domain)}

Topic: ${topic}

Question asked: ${question}
Candidate's answer: ${answer}${followUpContext}

Evaluate the answer and return this exact JSON shape:
{
  "score": <integer 1-10>,
  "strengths": [<string>, ...],
  "gaps": [<string>, ...],
  "needsFollowUp": <boolean>,
  "followUpQuestion": <string | null>
}

Scoring guide:
1-3: Missing core concepts, significant misunderstanding
4-5: Partial understanding, important gaps
6-7: Solid answer, minor gaps worth probing
8-9: Strong answer with good depth
10: Exceptional; nothing meaningful to add

Rules for needsFollowUp:
- true if score <= 6 AND a specific gap exists worth probing
- false if score >= 7 OR follow-ups already covered the gap
- followUpQuestion must be a single focused question targeting the biggest gap, or null if needsFollowUp is false
- followUpQuestion must be grounded in the topic or candidate-provided context, not generic`,
    json: true,
  };
}

export function buildReportPrompt(
  topic: string,
  interviewContext: string,
  history: QuestionRecord[],
  domain = TECH_INTERVIEW_PROMPT_DOMAIN,
): AICall {
  return {
    system: `You are an ${domain.interviewerRole} writing a post-interview evaluation report.
You must return ONLY valid JSON; no markdown, no explanation, no preamble.`,
    prompt: `${formatCandidateContext(interviewContext, domain)}

Topic: ${topic}

Full interview transcript:
${formatHistory(history)}

Write a consolidated report and return this exact JSON shape:
{
  "summary": <2-3 sentence overall assessment of the candidate's ${domain.reportPerformanceLabel}>,
  "strengths": [<string>, ...],
  "improvements": [<string>, ...]
}

Rules:
- summary must reference their actual answers and requested interview areas, not be generic
- strengths: 3-5 items, specific to what they demonstrated across all questions
- improvements: 3-5 items, concrete and actionable
- Base everything on the full transcript, not just individual scores
- Do not mention scores in the output`,
    json: true,
  };
}
