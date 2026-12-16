import { useEffect, useState } from "react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

// Renders nothing on the server, so prerendered HTML never shows a stale count.
export function Countdown({ to, className }: { to: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return <div className={className} aria-hidden="true" style={{ minHeight: "3.5rem" }} />;
  const ms = new Date(to).getTime() - now;
  if (ms <= 0) return null;
  const p = parts(ms);
  const items = [
    ["days", p.days],
    ["hours", p.hours],
    ["min", p.minutes],
    ["sec", p.seconds],
  ] as const;
  return (
    <div className={className} role="timer" aria-label={`Class starts in ${p.days} days ${p.hours} hours ${p.minutes} minutes`}>
      <div className="flex gap-3">
        {items.map(([label, value]) => (
          <div key={label} className="min-w-14 text-center">
            <div className="font-serif text-3xl tabular-nums">{String(value).padStart(2, "0")}</div>
            <div className="text-[0.7rem] uppercase tracking-[0.18em] opacity-70">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
