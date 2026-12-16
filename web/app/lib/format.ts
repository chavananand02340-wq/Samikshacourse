// Display helpers. All class times are shown in India Standard Time.
export const TZ = "Asia/Kolkata";

export function formatINR(paise: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: paise % 100 ? 2 : 0 }).format(paise / 100);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)).toUpperCase();
}

export function formatTimeRange(startIso: string, minutes: number): string {
  const end = new Date(new Date(startIso).getTime() + minutes * 60_000).toISOString();
  return `${formatTime(startIso)} to ${formatTime(end)} IST`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} minutes`;
  return m ? `${h} hours ${m} minutes` : `${h} hour${h > 1 ? "s" : ""}`;
}

// <input type="datetime-local"> values are read and written in IST.
export function isoToIstInput(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 330 * 60_000);
  return d.toISOString().slice(0, 16);
}
export function istInputToIso(value: string): string {
  return new Date(`${value}:00+05:30`).toISOString();
}

// Only same-site relative paths are accepted as a post-login destination.
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
