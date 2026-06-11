"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, ArrowUp, Square } from "lucide-react";

interface AnswerInputProps {
  disabled?: boolean;
  onSubmit: (answer: string) => void;
}

// Minimal types for Web Speech API
interface SpeechRecognitionResult {
  readonly [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionAlternative {
  readonly transcript: string;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: {
      new (): SpeechRecognition;
    };
    webkitSpeechRecognition?: {
      new (): SpeechRecognition;
    };
  }
}

export default function AnswerInput({ disabled, onSubmit }: AnswerInputProps) {
  const [value, setValue] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const valueBeforeRecordingRef = useRef("");
  
  const canSend = value.trim().length > 0 && !disabled;

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let sessionTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          sessionTranscript += event.results[i][0].transcript;
        }
        
        const base = valueBeforeRecordingRef.current;
        const space = base && !base.endsWith(" ") && !sessionTranscript.startsWith(" ") ? " " : "";
        setValue(base + space + sessionTranscript);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error("Speech recognition error", event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  function toggleRecording() {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      valueBeforeRecordingRef.current = value;
      setIsRecording(true);
      recognitionRef.current.start();
    }
  }

  function submit() {
    if (!canSend) return;
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
    }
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
    <div className={`rounded-card border transition-all duration-300 ${isRecording ? 'border-accent ring-2 ring-accent/10' : 'border-line'} bg-surface/70 p-3 shadow-soft backdrop-blur`}>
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
          disabled ? "The interviewer is considering…" : isRecording ? "Listening..." : "Take your time. Speak in specifics…"
        }
        className="w-full resize-none bg-transparent px-2 py-1.5 font-body text-base leading-relaxed text-fg placeholder:text-faint focus:outline-none disabled:opacity-60"
      />
      <div className="mt-1 flex items-center justify-between gap-3 px-1">
        <button
          type="button"
          onClick={toggleRecording}
          disabled={disabled}
          className={`flex items-center gap-1.5 rounded-pill border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-all ${
            isRecording 
              ? "border-accent bg-accent text-accent-contrast animate-pulse" 
              : "border-line text-muted hover:border-fg hover:text-fg"
          } disabled:opacity-40`}
        >
          {isRecording ? (
            <>
              <Square className="h-3 w-3 fill-current" />
              Recording...
            </>
          ) : (
            <>
              <Mic className="h-3.5 w-3.5" />
              Voice Record
            </>
          )}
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
      {isRecording && (
        <div className="mt-3 border-t border-line/40 pt-2.5 px-1 flex items-start gap-1.5 text-[11px] text-faint font-body leading-normal">
          <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent animate-pulse" />
          <span>Note: Transcriptions are processed via your browser&apos;s Web Speech API. Please review the text for any minor errors before submitting.</span>
        </div>
      )}
    </div>
  );
}
