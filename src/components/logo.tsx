import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <rect x="13" y="6" width="6" height="20" rx="3" className="fill-primary-foreground" />
      <rect x="6" y="13" width="20" height="6" rx="3" className="fill-primary-foreground" />
    </svg>
  )
}
