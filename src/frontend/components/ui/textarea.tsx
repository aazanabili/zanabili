import * as React from "react"

import { cn } from "@/frontend/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-0 placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-accent/40 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 flex field-sizing-content min-h-[120px] w-full rounded-2xl bg-surface px-3 py-2 text-base text-ink shadow-soft transition-[color,box-shadow] outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
