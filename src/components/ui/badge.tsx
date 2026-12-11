import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default: "border-transparent bg-foreground text-background",
  secondary: "border-transparent bg-[var(--card-muted)] text-[var(--text-soft)]",
  outline: "border-border text-foreground",
} as const

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & { variant?: keyof typeof variants }

/** shadcn/ui Badge. */
export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}
