"use client";

// AnswerInput — the candidate's answer box. Text today; the mic affordance is
// a deliberate seam for a future voice mode (disabled, clearly "coming"). Submit
// with the button or ⌘/Ctrl+Enter.
import { useState } from "react";
import { Mic, ArrowUp } from "lucide-react";

interface AnswerInputProps {
  // Disabled while the interviewer is considering the previous answer.
  disabled?: boolean;
  onSubmit: (answer: string) => void;
}

export default function AnswerInput({ disabled, onSubmit }: AnswerInputProps) {
  const [value, setValue] = useState("");
  const canSend = value.trim().length > 0 && !disabled;

  function submit() {
    if (!canSend) return;
    onSubmit(value.trim());
    setValue("");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className="rounded-card border border-line bg-surface/70 p-3 shadow-soft backdrop-blur">
      <label htmlFor="answer" className="sr-only">
        Your answer
      </label>
      <textarea
        id="answer"
        value={value}
        disabled={disabled}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        rows={4}
        placeholder={
          disabled ? "The interviewer is considering…" : "Take your time. Speak in specifics…"
        }
        className="w-full resize-none bg-transparent px-2 py-1.5 font-body text-base leading-relaxed text-fg placeholder:text-faint focus:outline-none disabled:opacity-60"
      />
      <div className="mt-1 flex items-center justify-between gap-3 px-1">
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Voice answers — coming soon"
          className="flex items-center gap-1.5 rounded-pill border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-faint"
        >
          <Mic className="h-3.5 w-3.5" aria-hidden />
          Voice soon
        </button>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[11px] text-faint sm:inline">
            ⌘ / Ctrl + Enter
          </span>
          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            className="flex items-center gap-1.5 rounded-pill bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-opacity disabled:opacity-40"
          >
            Send
            <ArrowUp className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
