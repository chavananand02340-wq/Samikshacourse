import { cx } from "./ui";

// Arched frame for Samiksha's photograph. Until real photography arrives it shows
// a calm placeholder instead of stock imagery.
export function PortraitFrame({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  return (
    <div className={cx("relative", className)}>
      <div className="absolute -inset-3 rounded-t-[999px] border border-brass-400/60" aria-hidden="true" />
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] bg-gradient-to-b from-ivory-200 to-ivory-300">
        {src ? (
          <img src={src} alt={alt} className="h-full w-full object-cover" loading="eager" />
        ) : (
          <div className="flex h-full flex-col items-center justify-end p-8 text-center text-brass-700" role="img" aria-label={alt}>
            <span className="font-serif text-6xl italic opacity-70">SS</span>
            <span className="mt-3 text-xs uppercase tracking-[0.2em] opacity-70">Photograph to come</span>
          </div>
        )}
      </div>
    </div>
  );
}
