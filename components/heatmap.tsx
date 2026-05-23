"use client";

import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";

type Cell = {
  date: string;
  attempted: number | null;
  solved: number | null;
  seconds: number | null;
};

export function Heatmap({ data }: { data: Cell[] }) {
  const today = new Date();
  const start = new Date();
  start.setDate(today.getDate() - 364);

  const values = data.map((d) => ({
    date: d.date,
    count: d.solved ?? 0,
    attempted: d.attempted ?? 0,
    seconds: d.seconds ?? 0,
  }));

  return (
    <div className="heatmap-editor">
      <CalendarHeatmap
        startDate={start}
        endDate={today}
        values={values}
        gutterSize={2}
        showWeekdayLabels
        classForValue={(v) => {
          const x = v as unknown as { count?: number } | undefined | null;
          const c = x?.count ?? 0;
          if (c === 0) return "color-empty";
          if (c >= 5) return "color-scale-4";
          if (c >= 3) return "color-scale-3";
          if (c >= 2) return "color-scale-2";
          return "color-scale-1";
        }}
        titleForValue={(v) => {
          const x = v as unknown as
            | { date: string; count?: number; attempted?: number }
            | undefined
            | null;
          if (!x?.date) return "no activity";
          return `${x.date}: ${x.count ?? 0} solved / ${x.attempted ?? 0} attempted`;
        }}
      />
      <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-[var(--color-fg-muted)]">
        <span>less</span>
        <span className="inline-block h-3 w-3 rounded-sm border border-[var(--color-border)] bg-[var(--color-bg)]" />
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "rgba(63,185,80,0.30)" }} />
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "rgba(63,185,80,0.55)" }} />
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "rgba(63,185,80,0.80)" }} />
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "#3fb950" }} />
        <span>more</span>
      </div>
      <style jsx global>{`
        .heatmap-editor .react-calendar-heatmap text {
          fill: var(--color-fg-subtle);
          font-size: 8px;
          font-family: var(--font-geist-mono);
        }
        .heatmap-editor .react-calendar-heatmap rect { rx: 2; ry: 2; }
        .heatmap-editor .color-empty {
          fill: var(--color-bg);
          stroke: var(--color-border);
          stroke-width: 1;
        }
        .heatmap-editor .color-scale-1 { fill: rgba(63,185,80,0.30); }
        .heatmap-editor .color-scale-2 { fill: rgba(63,185,80,0.55); }
        .heatmap-editor .color-scale-3 { fill: rgba(63,185,80,0.80); }
        .heatmap-editor .color-scale-4 { fill: #3fb950; }
      `}</style>
    </div>
  );
}
