export function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-brass-500" role="status" aria-label="Loading">
      <svg viewBox="0 0 40 40" className="h-10 w-10 animate-pulse" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <rect x="4" y="4" width="32" height="32" />
        <path d="M4 4L36 36M36 4L4 36M20 4L36 20L20 36L4 20Z" />
      </svg>
    </div>
  );
}
