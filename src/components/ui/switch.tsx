import { cn } from "@/lib/cn";

export function Switch({
  checked,
  onCheckedChange,
  id,
  className,
}: {
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  id?: string;
  className?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full border border-ink/15 transition-colors",
        checked ? "bg-brass" : "bg-ink/10",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "block size-5 rounded-full bg-card shadow-sm transition-transform",
          checked ? "translate-x-6" : "translate-x-1",
        )}
      />
    </button>
  );
}
