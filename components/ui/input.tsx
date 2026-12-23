import * as React from "react"
import { cn } from "@/lib/utils"

export const fieldStyles =
  "h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input data-slot="input" className={cn(fieldStyles, className)} {...props} />
  )
}

export { Input }
