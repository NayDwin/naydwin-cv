import { cn } from "@/lib/utils";

/** Round portrait. Shows an initial on a gold-tinted disc until a photo is uploaded. */
export function ProfilePhoto({
  name,
  photoUrl,
  priority = false,
  className,
}: {
  name: string;
  photoUrl: string;
  priority?: boolean;
  className?: string;
}) {
  const frame = cn(
    "relative aspect-square overflow-hidden rounded-full border border-primary/40 bg-card",
    className,
  );
  if (photoUrl) {
    return (
      <div className={frame}>
        <img
          src={photoUrl}
          alt={`Portrait of ${name}`}
          width={640}
          height={640}
          fetchPriority={priority ? "high" : "auto"}
          className="size-full object-cover"
        />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`Initial of ${name} — photo to be added`}
      className={cn(frame, "grid place-items-center [container-type:inline-size]")}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-b from-primary/20 via-primary/5 to-transparent"
      />
      <span
        aria-hidden
        className="relative font-display text-[52cqw] leading-none text-gold-gradient italic"
      >
        {name.charAt(0)}
      </span>
    </div>
  );
}
