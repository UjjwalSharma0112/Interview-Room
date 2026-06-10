// AccountTypePicker — the first signup choice; it drives the conditional
// fields and post-login routing. A real radio group (native inputs visually
// replaced by selectable cards) so it's fully keyboard- and screen-reader
// accessible.
import { GraduationCap, Mic, Users } from "lucide-react";
import type { AccountType } from "../authClient";

const OPTIONS: {
  value: AccountType;
  title: string;
  description: string;
  icon: typeof Mic;
}[] = [
  {
    value: "candidate",
    title: "Candidate",
    description: "Practice interviews and get an honest read.",
    icon: Mic,
  },
  {
    value: "institution",
    title: "Institution",
    description: "Track a cohort's interview readiness.",
    icon: GraduationCap,
  },
  {
    value: "recruiter",
    title: "Recruiter",
    description: "Review candidate reports and screen at scale.",
    icon: Users,
  },
];

interface AccountTypePickerProps {
  value: AccountType;
  onChange: (value: AccountType) => void;
}

export default function AccountTypePicker({
  value,
  onChange,
}: AccountTypePickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
        I&apos;m joining as
      </legend>
      <div role="radiogroup" className="grid gap-2 sm:grid-cols-3">
        {OPTIONS.map(({ value: v, title, description, icon: Icon }) => {
          const active = v === value;
          return (
            <label
              key={v}
              className={`flex cursor-pointer flex-col gap-2 rounded-card border p-3.5 transition-colors ${
                active
                  ? "border-accent bg-accent-soft"
                  : "border-line hover:border-fg"
              }`}
            >
              <input
                type="radio"
                name="accountType"
                value={v}
                checked={active}
                onChange={() => onChange(v)}
                className="sr-only"
              />
              <Icon
                className={active ? "h-5 w-5 text-accent" : "h-5 w-5 text-muted"}
                aria-hidden
              />
              <span className="font-display text-base font-medium text-fg">
                {title}
              </span>
              <span className="text-xs leading-snug text-muted">{description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
