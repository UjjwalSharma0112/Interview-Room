"use client";

// CompetencyChart — a radar of per-competency scores (0..5). Colors are read
// from the active theme's CSS variables (via the nearest themed ancestor), so
// the chart matches whichever surface it sits on without hardcoded hex.
import { useEffect, useRef, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import type { CompetencyScore } from "../types";

interface ThemeColors {
  accent: string;
  muted: string;
  line: string;
}

export default function CompetencyChart({
  competencies,
}: {
  competencies: CompetencyScore[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [colors, setColors] = useState<ThemeColors | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const styles = getComputedStyle(ref.current);
    const read = (name: string) => styles.getPropertyValue(name).trim();
    setColors({
      accent: read("--accent"),
      muted: read("--muted"),
      line: read("--line"),
    });
  }, []);

  const data = competencies.map((c) => ({ name: c.name, score: c.score }));

  return (
    <div ref={ref} className="h-72 w-full">
      {colors && (
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke={colors.line} />
            <PolarAngleAxis
              dataKey="name"
              tick={{ fill: colors.muted, fontSize: 11 }}
            />
            <Radar
              dataKey="score"
              stroke={colors.accent}
              fill={colors.accent}
              fillOpacity={0.22}
              strokeWidth={2}
              isAnimationActive={false}
              dot={{ r: 2.5, fill: colors.accent, strokeWidth: 0 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
