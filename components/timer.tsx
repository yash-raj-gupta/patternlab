"use client";

import { useEffect, useMemo, useState } from "react";
import { formatTimerHMS } from "@/lib/format";

export function Timer({ startedAt }: { startedAt: string | Date }) {
  const start = useMemo(
    () => (typeof startedAt === "string" ? new Date(startedAt) : startedAt),
    [startedAt],
  );
  const [elapsed, setElapsed] = useState(() =>
    Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000)),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [start]);

  return (
    <div className="flex items-baseline gap-3">
      <span className="font-mono text-xs text-[var(--color-accent-green)]">●</span>
      <span className="font-mono text-5xl font-bold tracking-tight tabular-nums text-[var(--color-fg)] sm:text-6xl">
        {formatTimerHMS(elapsed)}
      </span>
      <span className="font-mono text-xs text-[var(--color-fg-subtle)]">
        running
      </span>
    </div>
  );
}
